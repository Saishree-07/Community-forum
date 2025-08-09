import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getPosts } from '../../store/slices/postSlice';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  TextField,
  InputAdornment,
} from '@mui/material';
import {
  ArrowUpward,
  ArrowDownward,
  MoreVert,
  Search,
} from '@mui/icons-material';
import { Link } from 'react-router-dom';

const Home = () => {
  const dispatch = useDispatch();
  const { posts, loading } = useSelector((state) => state.posts);
  const [sortAnchorEl, setSortAnchorEl] = useState(null);
  const [sortBy, setSortBy] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    dispatch(getPosts());
  }, [dispatch]);

  const handleSortClick = (event) => {
    setSortAnchorEl(event.currentTarget);
  };

  const handleSortClose = () => {
    setSortAnchorEl(null);
  };

  const handleSortSelect = (sort) => {
    setSortBy(sort);
    handleSortClose();
  };

  const filteredPosts = posts.filter((post) =>
    post.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedPosts = [...filteredPosts].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.createdAt) - new Date(a.createdAt);
      case 'oldest':
        return new Date(a.createdAt) - new Date(b.createdAt);
      case 'mostUpvoted':
        return (b.score || 0) - (a.score || 0);
      case 'mostCommented':
        return (b.comments?.length || 0) - (a.comments?.length || 0);
      default:
        return 0;
    }
  });

  if (loading) {
    return (
      <Container>
        <Typography>Loading...</Typography>
      </Container>
    );
  }

  return (
    <Container>
      <Box sx={{ my: 4 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder="Search posts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={6} sx={{ textAlign: 'right' }}>
            <Button
              variant="outlined"
              onClick={handleSortClick}
              endIcon={<MoreVert />}
            >
              Sort by: {sortBy}
            </Button>
            <Menu
              anchorEl={sortAnchorEl}
              open={Boolean(sortAnchorEl)}
              onClose={handleSortClose}
            >
              <MenuItem onClick={() => handleSortSelect('newest')}>
                Newest
              </MenuItem>
              <MenuItem onClick={() => handleSortSelect('oldest')}>
                Oldest
              </MenuItem>
              <MenuItem onClick={() => handleSortSelect('mostUpvoted')}>
                Most Upvoted
              </MenuItem>
              <MenuItem onClick={() => handleSortSelect('mostCommented')}>
                Most Commented
              </MenuItem>
            </Menu>
          </Grid>
        </Grid>
      </Box>

      <Grid container spacing={3}>
        {sortedPosts.map((post) => (
          <Grid item xs={12} key={post._id}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="h6" component={Link} to={`/post/${post._id}`}>
                    {post.title}
                  </Typography>
                  <Box>
                    <IconButton size="small">
                      <ArrowUpward />
                    </IconButton>
                    <Typography variant="body2" component="span">
                      {typeof post.score === 'number' ? post.score : 0}
                    </Typography>
                    <IconButton size="small">
                      <ArrowDownward />
                    </IconButton>
                  </Box>
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Posted by {post.author.username} in r/{post.subreddit}
                </Typography>
                <Box sx={{ mt: 2 }}>
                  {post.tags.map((tag) => (
                    <Chip
                      key={tag}
                      label={tag}
                      size="small"
                      sx={{ mr: 1, mb: 1 }}
                    />
                  ))}
                </Box>
                <Typography variant="body2" sx={{ mt: 2 }}>
                  {post.content.substring(0, 200)}...
                </Typography>
                <Box sx={{ mt: 2, display: 'flex', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    {(post.comments?.length || post.commentsCount || 0)} comments
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};

export default Home; 