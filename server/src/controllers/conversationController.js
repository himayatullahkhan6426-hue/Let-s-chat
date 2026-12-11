
const { emitToConversation } = require('../services/realtime')

const conversationQuery = `
  SELECT
    c.id,
    c.type,
    c.title,
    c.avatar_url AS "avatarUrl",
    c.updated_at AS "updatedAt",
    $1::uuid AS "currentUserId",

    (
      SELECT COALESCE(
        json_agg(
          json_build_object(
            'id', u2.id,
            'displayName', u2.display_name,
            'username', u2.username,
            'avatarUrl', u2.avatar_url,
            'isOnline', u2.is_online,
            'lastSeenAt', u2.last_seen_at
          )
        ),
        '[]'::json
      )
      FROM conversation_members cm2
      JOIN users u2 ON u2.id = cm2.user_id
      WHERE cm2.conversation_id = c.id
        AND cm2.left_at IS NULL
    ) AS members,

    (
      SELECT json_build_object(
        'id', m.id,
        'content', m.content,
        'messageType', m.message_type,
        'createdAt', m.created_at,
        'sender', json_build_object(
          'id', u.id,
          'displayName', u.display_name,
          'username', u.username
        )
      )
      FROM messages m
      LEFT JOIN users u ON u.id = m.sender_id
      WHERE m.conversation_id = c.id
      ORDER BY m.created_at DESC
      LIMIT 1
    ) AS "lastMessage",

    (
      SELECT count(*)::int
      FROM messages m
      LEFT JOIN message_reads r
        ON r.message_id = m.id AND r.user_id = $1
      WHERE m.conversation_id = c.id
        AND m.sender_id <> $1
        AND r.read_at IS NULL
    ) AS "unreadCount"

  FROM conversations c
  JOIN conversation_members cm ON cm.conversation_id = c.id
  WHERE cm.user_id = $1
    AND cm.left_at IS NULL
`

function createConversationController({ pool }) {
  const isMember = async (conversationId, userId) => {
    const result = await pool.query(
      `SELECT 1
       FROM conversation_members
       WHERE conversation_id = $1
         AND user_id = $2
         AND left_at IS NULL`,
      [conversationId, userId]
    )

    return result.rowCount > 0
  }

  return {
    list: async (req, res) => {
      const { rows } = await pool.query(
        `${conversationQuery} ORDER BY c.updated_at DESC`,
        [req.auth.sub]
      )

      res.json({ conversations: rows })
    },

    createDirect: async (req, res) => {
      const { userId } = req.body

      if (!userId || userId === req.auth.sub) {
        return res.status(400).json({
          message: 'Choose another user.'
        })
      }

      const client = await pool.connect()

      try {
        await client.query('BEGIN')

        const key = [req.auth.sub, userId].sort().join(':')

        let result = await client.query(
          'SELECT id FROM conversations WHERE direct_key = $1',
          [key]
        )

        let conversationId = result.rows[0]?.id

        if (!conversationId) {
          result = await client.query(
            `INSERT INTO conversations
              (type, direct_key, created_by)
             VALUES ('direct', $1, $2)
             RETURNING id`,
            [key, req.auth.sub]
          )

          conversationId = result.rows[0].id

          await client.query(
            `INSERT INTO conversation_members
              (conversation_id, user_id, role, added_by)
             VALUES
              ($1, $2, $3, $4),
              ($1, $5, $3, $4)`,
            [conversationId, req.auth.sub, 'member', req.auth.sub, userId]
          )
        }

        await client.query('COMMIT')

        const { rows } = await pool.query(
          `${conversationQuery} AND c.id = $2`,
          [req.auth.sub, conversationId]
        )

        res.status(201).json({ conversation: rows[0] })
      } catch (error) {
        await client.query('ROLLBACK')
        throw error
      } finally {
        client.release()
      }
    },

    messages: async (req, res) => {
      const { conversationId } = req.params

      if (!(await isMember(conversationId, req.auth.sub))) {
        return res.status(403).json({
          message: 'You do not have access to this conversation.'
        })
      }

      const { rows } = await pool.query(
        `SELECT
          m.id,
          m.conversation_id AS "conversationId",
          m.content,
          m.message_type AS "messageType",
          m.reply_to_id AS "replyToId",
          m.is_edited AS "isEdited",
          m.created_at AS "createdAt",
          json_build_object(
            'id', u.id,
            'displayName', u.display_name,
            'username', u.username,
            'avatarUrl', u.avatar_url
          ) AS sender
         FROM messages m
         LEFT JOIN users u ON u.id = m.sender_id
         WHERE m.conversation_id = $1
           AND m.deleted_for_everyone_at IS NULL
         ORDER BY m.created_at ASC
         LIMIT 100`,
        [conversationId]
      )

      res.json({ messages: rows })
    },

    sendMessage: async (req, res) => {
      const { conversationId } = req.params
      const { content, replyToId = null } = req.body

      if (!content?.trim() || content.trim().length > 5000) {
        return res.status(400).json({
          message: 'Message must be between 1 and 5000 characters.'
        })
      }

      if (!(await isMember(conversationId, req.auth.sub))) {
        return res.status(403).json({
          message: 'You do not have access to this conversation.'
        })
      }

      const { rows } = await pool.query(
        `INSERT INTO messages
          (conversation_id, sender_id, content, reply_to_id)
         VALUES ($1, $2, $3, $4)
         RETURNING
          id,
          conversation_id AS "conversationId",
          content,
          message_type AS "messageType",
          created_at AS "createdAt"`,
        [conversationId, req.auth.sub, content.trim(), replyToId]
      )

      await pool.query(
        'UPDATE conversations SET updated_at = NOW() WHERE id = $1',
        [conversationId]
      )

      const message = {
        ...rows[0],
        sender: { id: req.auth.sub }
      }

      emitToConversation(conversationId, 'message:new', message)

      res.status(201).json({ message })
    }
  }
}

module.exports = createConversationController
