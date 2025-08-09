import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Get all posts
export const getPosts = createAsyncThunk(
    'posts/getPosts',
    async (_, { rejectWithValue }) => {
        try {
            const res = await axios.get(`${API_URL}/posts`);
            return res.data;
        } catch (err) {
            return rejectWithValue(err.response.data);
        }
    }
);

// Get post by ID
export const getPostById = createAsyncThunk(
    'posts/getPostById',
    async (id, { rejectWithValue }) => {
        try {
            const res = await axios.get(`${API_URL}/posts/${id}`);
            return res.data;
        } catch (err) {
            return rejectWithValue(err.response.data);
        }
    }
);

// Create post
export const createPost = createAsyncThunk(
    'posts/createPost',
    async (formData, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'x-auth-token': token
                }
            };
            const res = await axios.post(
                `${API_URL}/posts`,
                formData,
                config
            );
            return res.data;
        } catch (err) {
            return rejectWithValue(err.response.data);
        }
    }
);

// Update post
export const updatePost = createAsyncThunk(
    'posts/updatePost',
    async ({ id, title, content, tags }, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token
                }
            };

            const res = await axios.put(
                `${API_URL}/posts/${id}`,
                { title, content, tags },
                config
            );
            return res.data;
        } catch (err) {
            return rejectWithValue(err.response.data);
        }
    }
);

// Delete post
export const deletePost = createAsyncThunk(
    'posts/deletePost',
    async (id, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    'x-auth-token': token
                }
            };

            await axios.delete(`${API_URL}/posts/${id}`, config);
            return id;
        } catch (err) {
            return rejectWithValue(err.response.data);
        }
    }
);

// Upvote post
export const upvotePost = createAsyncThunk(
    'posts/upvotePost',
    async (id, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    'x-auth-token': token
                }
            };

            const res = await axios.put(
                `${API_URL}/posts/upvote/${id}`,
                {},
                config
            );
            return res.data;
        } catch (err) {
            return rejectWithValue(err.response.data);
        }
    }
);

// Downvote post
export const downvotePost = createAsyncThunk(
    'posts/downvotePost',
    async (id, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    'x-auth-token': token
                }
            };

            const res = await axios.put(
                `${API_URL}/posts/downvote/${id}`,
                {},
                config
            );
            return res.data;
        } catch (err) {
            return rejectWithValue(err.response.data);
        }
    }
);

const initialState = {
    posts: [],
    post: null,
    loading: false,
    error: null
};

const postSlice = createSlice({
    name: 'posts',
    initialState,
    reducers: {
        clearPost: (state) => {
            state.post = null;
        },
        clearError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            // Get all posts
            .addCase(getPosts.pending, (state) => {
                state.loading = true;
            })
            .addCase(getPosts.fulfilled, (state, action) => {
                state.loading = false;
                state.posts = action.payload;
            })
            .addCase(getPosts.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Get post by ID
            .addCase(getPostById.pending, (state) => {
                state.loading = true;
            })
            .addCase(getPostById.fulfilled, (state, action) => {
                state.loading = false;
                state.post = action.payload;
            })
            .addCase(getPostById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Create post
            .addCase(createPost.pending, (state) => {
                state.loading = true;
            })
            .addCase(createPost.fulfilled, (state, action) => {
                state.loading = false;
                state.posts.unshift(action.payload);
            })
            .addCase(createPost.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Update post
            .addCase(updatePost.pending, (state) => {
                state.loading = true;
            })
            .addCase(updatePost.fulfilled, (state, action) => {
                state.loading = false;
                state.posts = state.posts.map(post =>
                    post._id === action.payload._id ? action.payload : post
                );
                state.post = action.payload;
            })
            .addCase(updatePost.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Delete post
            .addCase(deletePost.pending, (state) => {
                state.loading = true;
            })
            .addCase(deletePost.fulfilled, (state, action) => {
                state.loading = false;
                state.posts = state.posts.filter(post => post._id !== action.payload);
                state.post = null;
            })
            .addCase(deletePost.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Upvote post
            .addCase(upvotePost.pending, (state) => {
                state.loading = true;
            })
            .addCase(upvotePost.fulfilled, (state, action) => {
                state.loading = false;
                state.posts = state.posts.map(post =>
                    post._id === action.payload._id ? action.payload : post
                );
                if (state.post && state.post._id === action.payload._id) {
                    state.post = action.payload;
                }
            })
            .addCase(upvotePost.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Downvote post
            .addCase(downvotePost.pending, (state) => {
                state.loading = true;
            })
            .addCase(downvotePost.fulfilled, (state, action) => {
                state.loading = false;
                state.posts = state.posts.map(post =>
                    post._id === action.payload._id ? action.payload : post
                );
                if (state.post && state.post._id === action.payload._id) {
                    state.post = action.payload;
                }
            })
            .addCase(downvotePost.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});

export const { clearPost, clearError } = postSlice.actions;
export default postSlice.reducer; 