ALTER TABLE ref_users ADD COLUMN IF NOT EXISTS avatar_url TEXT;
CREATE INDEX IF NOT EXISTS posts_author ON op_posts(user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS comments_author ON op_comments(user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS reactions_post ON op_reactions(post_id);
CREATE INDEX IF NOT EXISTS reactions_comment ON op_reactions(comment_id);
