package storage

import (
	"context"
	"encoding/json"
)

func (s *Storage) Profile(ctx context.Context, id int) (json.RawMessage, error) {
	const query = `
 SELECT json_build_object('id',u.id,'username',u.username,'created_at',u.created_at,'avatar_url',u.avatar_url,
 'posts',ARRAY(SELECT json_build_object('id',p.id,'title',p.title,'text',left(p.content,240),'date',p.created_at,
 'score',COALESCE((SELECT sum(reaction_value) FROM op_reactions WHERE post_id=p.id),0))
 FROM op_posts p WHERE p.user_id=u.id ORDER BY p.created_at DESC),
 'comments',ARRAY(SELECT json_build_object('id',p.id,'comment',c.id,'title',p.title,'text',left(c.content,240),'date',c.created_at,
 'score',COALESCE((SELECT sum(reaction_value) FROM op_reactions WHERE comment_id=c.id),0))
 FROM op_comments c JOIN op_posts p ON p.id=c.post_id WHERE c.user_id=u.id ORDER BY c.created_at DESC),
 'reactions',ARRAY(SELECT json_build_object('id',p.id,'comment',r.comment_id,'title',p.title,'text',left(COALESCE(c.content,p.content),240),'value',r.reaction_value)
 FROM op_reactions r LEFT JOIN op_comments c ON c.id=r.comment_id JOIN op_posts p ON p.id=COALESCE(r.post_id,c.post_id)
 WHERE r.user_id=u.id ORDER BY r.id DESC))
 FROM ref_users u WHERE u.id=$1`
	var result json.RawMessage
	err := s.pool.QueryRow(ctx, query, id).Scan(&result)
	return result, err
}
func (s *Storage) Avatar(ctx context.Context, id int, url string) error {
	_, err := s.pool.Exec(ctx, "UPDATE ref_users SET avatar_url=NULLIF($2,'') WHERE id=$1", id, url)
	return err
}
