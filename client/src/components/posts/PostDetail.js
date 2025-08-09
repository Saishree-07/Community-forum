import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  getPostById,
  upvotePost,
  downvotePost,
  deletePost,
} from '../../store/slices/postSlice';
import {
  getComments,
  createComment,
  upvoteComment,
  downvoteComment,
  deleteComment,
} from '../../store/slices/commentSlice';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  TextField,
  IconButton,
  Divider,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tooltip,
} from '@mui/material';
import {
  ArrowUpward,
  ArrowDownward,
  Delete,
  Edit,
  Reply,
} from '@mui/icons-material';

const PostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { post, loading } = useSelector((state) => state.posts);
  const { comments } = useSelector((state) => state.comments);
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const [comment, setComment] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [replyContent, setReplyContent] = useState({});
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [expandedReplies, setExpandedReplies] = useState({});

  useEffect(() => {
    dispatch(getPostById(id));
    dispatch(getComments(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (!loading && post === null) {
      navigate('/');
    }
  }, [post, loading, navigate]);

  const handleVote = (type) => {
    if (!isAuthenticated) {
      alert('Please log in to vote on posts.');
      return;
    }
    if (type === 'upvote') {
      dispatch(upvotePost(id));
    } else {
      dispatch(downvotePost(id));
    }
  };

  const handleCommentVote = (commentId, type) => {
    if (!isAuthenticated) {
      alert('Please log in to vote on comments.');
      return;
    }
    if (type === 'upvote') {
      dispatch(upvoteComment(commentId));
    } else {
      dispatch(downvoteComment(commentId));
    }
  };

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      alert('Please log in to comment.');
      return;
    }
    if (replyTo) {
      // Submitting a reply
      const replyText = replyContent[replyTo] || '';
      if (replyText.trim()) {
        dispatch(createComment({ postId: id, content: replyText, parentId: replyTo }));
        setReplyContent((prev) => ({ ...prev, [replyTo]: '' }));
        setReplyTo(null);
      }
    } else {
      // Submitting a top-level comment
      if (comment.trim()) {
        dispatch(createComment({ postId: id, content: comment, parentId: null }));
        setComment('');
      }
    }
  };

  const handleDeletePost = () => {
    dispatch(deletePost(id));
  };

  const handleDeleteComment = (commentId) => {
    dispatch(deleteComment(commentId)).then(() => {
      dispatch(getComments(id));
    });
  };

  // Helper to check if user has upvoted/downvoted
  const hasUpvoted = post && user && post.upvotes && post.upvotes.includes(user._id);
  const hasDownvoted = post && user && post.downvotes && post.downvotes.includes(user._id);
  const postScore = post && post.upvotes && post.downvotes ? post.upvotes.length - post.downvotes.length : 0;

  // Group comments by parent
  const topLevelComments = comments.filter((c) => !c.parentComment);
  const repliesByParent = comments.reduce((acc, c) => {
    if (c.parentComment) {
      acc[c.parentComment] = acc[c.parentComment] || [];
      acc[c.parentComment].push(c);
    }
    return acc;
  }, {});

  const handleToggleReplies = (commentId) => {
    setExpandedReplies((prev) => ({ ...prev, [commentId]: !prev[commentId] }));
  };

  const renderReplies = (parentId) => {
    const replies = repliesByParent[parentId] || [];
    return replies.map((reply) => (
      <Box key={reply._id} sx={{ ml: 4, mt: 1 }}>
        <Paper sx={{ p: 2, mb: 1, background: '#fafafa' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="body2" color="text.secondary">
              {reply.author.username}
            </Typography>
            {user && user._id === reply.author._id && (
              <IconButton size="small" onClick={() => handleDeleteComment(reply._id)}>
                <Delete />
              </IconButton>
            )}
          </Box>
          <Typography variant="body1" sx={{ mt: 1 }}>{typeof reply.content === 'string' ? reply.content : ''}</Typography>
          <Box sx={{ mt: 1, display: 'flex', alignItems: 'center' }}>
            <Tooltip title={isAuthenticated ? 'Like' : 'Log in to like'}>
              <span>
                <IconButton
                  size="small"
                  onClick={() => handleCommentVote(reply._id, 'upvote')}
                  disabled={!isAuthenticated}
                  color={'primary'}
                >
                  <ArrowUpward fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
            <Typography variant="body2" sx={{ mx: 1 }}>{typeof reply.score === 'number' ? reply.score : 0}</Typography>
            <Tooltip title={isAuthenticated ? 'Dislike' : 'Log in to dislike'}>
              <span>
                <IconButton
                  size="small"
                  onClick={() => handleCommentVote(reply._id, 'downvote')}
                  disabled={!isAuthenticated}
                  color={'error'}
                >
                  <ArrowDownward fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
            <Button size="small" startIcon={<Reply />} onClick={() => { setReplyTo(reply._id); }} sx={{ ml: 2 }}>
              Reply
            </Button>
          </Box>
          {replyTo === reply._id && isAuthenticated && (
            <Box component="form" onSubmit={handleCommentSubmit} sx={{ mt: 2 }}>
              <TextField
                fullWidth
                multiline
                rows={2}
                placeholder="Write a reply..."
                value={replyContent[reply._id] || ''}
                onChange={(e) => setReplyContent((prev) => ({ ...prev, [reply._id]: e.target.value }))}
                sx={{ mb: 1 }}
              />
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button type="submit" variant="contained" size="small">Reply</Button>
                <Button variant="outlined" size="small" onClick={() => { setReplyTo(null); setReplyContent((prev) => ({ ...prev, [reply._id]: '' })); }}>Cancel</Button>
              </Box>
            </Box>
          )}
        </Paper>
      </Box>
    ));
  };

  if (loading) {
    return (
      <Container>
        <Typography>Loading...</Typography>
      </Container>
    );
  }

  if (!post) {
    return (
      <Container>
        <Typography>Post not found</Typography>
      </Container>
    );
  }

  return (
    <Container>
      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="h4">{post.title}</Typography>
          {user && user._id === post.author._id && (
            <Box>
              <IconButton onClick={() => navigate(`/edit-post/${id}`)}>
                <Edit />
              </IconButton>
              <IconButton onClick={() => setDeleteDialogOpen(true)}>
                <Delete />
              </IconButton>
            </Box>
          )}
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Posted by {post.author.username} in r/{post.subreddit}
        </Typography>
        <Box sx={{ mt: 2 }}>
          {post.tags.map((tag) => (
            <Chip key={tag} label={tag} size="small" sx={{ mr: 1, mb: 1 }} />
          ))}
        </Box>
        <Typography variant="body1" sx={{ mt: 2 }}>
          {post.content}
        </Typography>
        {post.image && (
          <Box sx={{ mt: 2, textAlign: 'center' }}>
            <img
              src={post.image.startsWith('http') ? post.image : `http://localhost:5000${post.image}`}
              alt="Post"
              style={{
                maxWidth: '100%',
                maxHeight: 400,
                borderRadius: 12,
                border: '2px solid #e0e0e0',
                boxShadow: '0 4px 24px rgba(0,0,0,0.10)',
                transition: 'transform 0.3s cubic-bezier(.4,2,.6,1)',
                cursor: 'pointer',
              }}
              onMouseOver={e => (e.currentTarget.style.transform = 'scale(1.04)')}
              onMouseOut={e => (e.currentTarget.style.transform = 'scale(1)')}
            />
          </Box>
        )}
        <Box sx={{ mt: 2, display: 'flex', alignItems: 'center' }}>
          <Tooltip title={isAuthenticated ? 'Like' : 'Log in to like'}>
            <span>
              <IconButton
                onClick={() => handleVote('upvote')}
                disabled={!isAuthenticated}
                color={'primary'}
              >
                <ArrowUpward />
              </IconButton>
            </span>
          </Tooltip>
          <Typography variant="body2" sx={{ mx: 1 }}>{typeof post.score === 'number' ? post.score : 0}</Typography>
          <Tooltip title={isAuthenticated ? 'Dislike' : 'Log in to dislike'}>
            <span>
              <IconButton
                onClick={() => handleVote('downvote')}
                disabled={!isAuthenticated}
                color={'error'}
              >
                <ArrowDownward />
              </IconButton>
            </span>
          </Tooltip>
        </Box>
      </Paper>

      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Comments
        </Typography>
        {isAuthenticated && !replyTo ? (
          <Box component="form" onSubmit={handleCommentSubmit}>
            <TextField
              fullWidth
              multiline
              rows={3}
              placeholder="Write a comment..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              sx={{ mb: 2 }}
            />
            <Button type="submit" variant="contained">
              Comment
            </Button>
          </Box>
        ) : !isAuthenticated ? (
          <Typography color="text.secondary">Please log in to comment.</Typography>
        ) : null}
      </Box>

      {topLevelComments.map((comment) => {
        const replies = repliesByParent[comment._id] || [];
        return (
          <Box key={comment._id} sx={{ mt: 2 }}>
            <Paper sx={{ p: 2, mb: 1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">
                  {comment.author.username}
                </Typography>
                {user && user._id === comment.author._id && (
                  <IconButton size="small" onClick={() => handleDeleteComment(comment._id)}>
                    <Delete />
                  </IconButton>
                )}
              </Box>
              <Typography variant="body1" sx={{ mt: 1 }}>{typeof comment.content === 'string' ? comment.content : ''}</Typography>
              <Box sx={{ mt: 1, display: 'flex', alignItems: 'center' }}>
                <Tooltip title={isAuthenticated ? 'Like' : 'Log in to like'}>
                  <span>
                    <IconButton
                      size="small"
                      onClick={() => handleCommentVote(comment._id, 'upvote')}
                      disabled={!isAuthenticated}
                      color={'primary'}
                    >
                      <ArrowUpward fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>
                <Typography variant="body2" sx={{ mx: 1 }}>{typeof comment.score === 'number' ? comment.score : 0}</Typography>
                <Tooltip title={isAuthenticated ? 'Dislike' : 'Log in to dislike'}>
                  <span>
                    <IconButton
                      size="small"
                      onClick={() => handleCommentVote(comment._id, 'downvote')}
                      disabled={!isAuthenticated}
                      color={'error'}
                    >
                      <ArrowDownward fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>
                <Button size="small" startIcon={<Reply />} onClick={() => { setReplyTo(comment._id); }} sx={{ ml: 2 }}>
                  Reply
                </Button>
              </Box>
              {replyTo === comment._id && isAuthenticated && (
                <Box component="form" onSubmit={handleCommentSubmit} sx={{ mt: 2 }}>
                  <TextField
                    fullWidth
                    multiline
                    rows={2}
                    placeholder="Write a reply..."
                    value={replyContent[comment._id] || ''}
                    onChange={(e) => setReplyContent((prev) => ({ ...prev, [comment._id]: e.target.value }))}
                    sx={{ mb: 1 }}
                  />
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button type="submit" variant="contained" size="small">Reply</Button>
                    <Button variant="outlined" size="small" onClick={() => { setReplyTo(null); setReplyContent((prev) => ({ ...prev, [comment._id]: '' })); }}>Cancel</Button>
                  </Box>
                </Box>
              )}
              {replies.length > 0 && (
                <Button size="small" sx={{ mt: 1 }} onClick={() => handleToggleReplies(comment._id)}>
                  {expandedReplies[comment._id] ? 'Hide replies' : `View replies (${replies.length})`}
                </Button>
              )}
            </Paper>
            {expandedReplies[comment._id] && renderReplies(comment._id)}
          </Box>
        );
      })}

      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Delete Post</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this post?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDeletePost} color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default PostDetail; 