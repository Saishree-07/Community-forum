import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  TextField,
  Tabs,
  Tab,
  Grid,
  Card,
  CardContent,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Avatar,
} from '@mui/material';
import { Edit, Delete } from '@mui/icons-material';
import axios from 'axios';
import { updateProfile } from '../../store/slices/authSlice';

const API_URL = 'http://localhost:5000/api';

const Profile = () => {
  const params = useParams();
  const { user: loggedInUser, isAuthenticated } = useSelector((state) => state.auth);
  const username = params.username || loggedInUser?.username;
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [profileUser, setProfileUser] = useState(null);
  const [profilePosts, setProfilePosts] = useState([]);
  const [tabValue, setTabValue] = useState(0);
  const [editMode, setEditMode] = useState(false);
  const [bio, setBio] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!username) return;
    const fetchProfile = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get(`${API_URL}/users/profile/${username}`);
        setProfileUser(res.data.user);
        setProfilePosts(res.data.posts);
        setBio(res.data.user.bio || '');
      } catch (err) {
        setError(err.response?.data?.msg || 'User not found');
        setProfileUser(null);
        setProfilePosts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [username]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleBioSubmit = (e) => {
    e.preventDefault();
    dispatch(updateProfile({ bio }));
    setEditMode(false);
    // Optionally update local state for immediate feedback
    setProfileUser((prev) => prev ? { ...prev, bio } : prev);
  };

  if (loading) {
    return (
      <Container>
        <Typography>Loading...</Typography>
      </Container>
    );
  }

  if (error || !profileUser) {
    return (
      <Container>
        <Typography>{error || 'User not found'}</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="md">
      <Paper sx={{ p: 4, mt: 4, mb: 4, borderRadius: 4, boxShadow: '0 2px 16px rgba(0,0,0,0.08)' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 3 }}>
          <Avatar sx={{ width: 72, height: 72, fontSize: 36, bgcolor: 'primary.main' }} src={profileUser.avatar}>
            {profileUser.username[0].toUpperCase()}
          </Avatar>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700 }}>{username}</Typography>
            {/* <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Karma: {profileUser.karma}
            </Typography> */}
            {isAuthenticated && loggedInUser && loggedInUser.username === username && (
              <Button
                variant="outlined"
                startIcon={<Edit />}
                onClick={() => setEditMode(true)}
                sx={{ mt: 1 }}
              >
                Edit Profile
              </Button>
            )}
          </Box>
        </Box>
        {editMode ? (
          <Box component="form" onSubmit={handleBioSubmit} sx={{ mb: 3 }}>
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              sx={{ mb: 2 }}
            />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button type="submit" variant="contained">
                Save
              </Button>
              <Button
                variant="outlined"
                onClick={() => setEditMode(false)}
              >
                Cancel
              </Button>
            </Box>
          </Box>
        ) : (
          <Typography variant="body1" sx={{ mb: 3, whiteSpace: 'pre-line' }}>
            {profileUser.bio || 'No bio yet'}
          </Typography>
        )}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab label="Posts" />
            <Tab label="About" />
          </Tabs>
        </Box>
        {tabValue === 0 && (
          <Grid container spacing={3}>
            {profilePosts.length === 0 ? (
              <Grid item xs={12}><Typography>No posts yet.</Typography></Grid>
            ) : (
              profilePosts.map((post) => (
                <Grid item xs={12} sm={6} key={post._id}>
                  <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <CardContent>
                      <Typography
                        variant="h6"
                        component={Link}
                        to={`/post/${post._id}`}
                        sx={{ textDecoration: 'none', color: 'primary.main', fontWeight: 600 }}
                      >
                        {post.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        Posted in r/{post.subreddit}
                      </Typography>
                      <Typography variant="body2" sx={{ mt: 2 }}>
                        {post.content.substring(0, 120)}{post.content.length > 120 ? '...' : ''}
                      </Typography>
                    </CardContent>
                    {isAuthenticated && loggedInUser && loggedInUser.username === username && (
                      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, p: 1 }}>
                        <IconButton
                          size="small"
                          onClick={() => navigate(`/edit-post/${post._id}`)}
                        >
                          <Edit fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => setDeleteDialogOpen(true)}
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </Box>
                    )}
                  </Card>
                </Grid>
              ))
            )}
          </Grid>
        )}
        {tabValue === 1 && (
          <Box>
            <Typography variant="h6" gutterBottom>
              About u/{username}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Karma: {profileUser.karma}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Joined: {new Date(profileUser.createdAt).toLocaleDateString()}
            </Typography>
          </Box>
        )}
      </Paper>

      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Delete Post</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this post?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button color="error" onClick={() => setDeleteDialogOpen(false)}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Profile; 