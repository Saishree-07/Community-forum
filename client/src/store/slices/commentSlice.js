import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Get comments for a post
export const getComments = createAsyncThunk(
    'comments/getComments',
    async (postId, { rejectWithValue }) => {
        try {
            const res = await axios.get(`${API_URL}/comments/post/${postId}`);
            return res.data;
        } catch (err) {
            return rejectWithValue(err.response.data);
        }
    }
);

// Create comment
export const createComment = createAsyncThunk(
    'comments/createComment',
    async ({ postId, content, parentComment }, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token
                }
            };

            const res = await axios.post(
                `${API_URL}/comments/${postId}`,
                { content, parentComment },
                config
            );
            return res.data;
        } catch (err) {
            return rejectWithValue(err.response.data);
        }
    }
);

// Update comment
export const updateComment = createAsyncThunk(
    'comments/updateComment',
    async ({ id, content }, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token
                }
            };

            const res = await axios.put(
                `${API_URL}/comments/${id}`,
                { content },
                config
            );
            return res.data;
        } catch (err) {
            return rejectWithValue(err.response.data);
        }
    }
);

// Delete comment
export const deleteComment = createAsyncThunk(
    'comments/deleteComment',
    async (id, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    'x-auth-token': token
                }
            };

            await axios.delete(`${API_URL}/comments/${id}`, config);
            return id;
        } catch (err) {
            return rejectWithValue(err.response.data);
        }
    }
);

// Upvote comment
export const upvoteComment = createAsyncThunk(
    'comments/upvoteComment',
    async (id, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    'x-auth-token': token
                }
            };

            const res = await axios.put(
                `${API_URL}/comments/upvote/${id}`,
                {},
                config
            );
            return res.data;
        } catch (err) {
            return rejectWithValue(err.response.data);
        }
    }
);

// Downvote comment
export const downvoteComment = createAsyncThunk(
    'comments/downvoteComment',
    async (id, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    'x-auth-token': token
                }
            };

            const res = await axios.put(
                `${API_URL}/comments/downvote/${id}`,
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
    comments: [],
    loading: false,
    error: null
};

const commentSlice = createSlice({
    name: 'comments',
    initialState,
    reducers: {
        clearComments: (state) => {
            state.comments = [];
        },
        clearError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            // Get comments
            .addCase(getComments.pending, (state) => {
                state.loading = true;
            })
            .addCase(getComments.fulfilled, (state, action) => {
                state.loading = false;
                state.comments = action.payload;
            })
            .addCase(getComments.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Create comment
            .addCase(createComment.pending, (state) => {
                state.loading = true;
            })
            .addCase(createComment.fulfilled, (state, action) => {
                state.loading = false;
                state.comments.unshift(action.payload);
            })
            .addCase(createComment.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Update comment
            .addCase(updateComment.pending, (state) => {
                state.loading = true;
            })
            .addCase(updateComment.fulfilled, (state, action) => {
                state.loading = false;
                state.comments = state.comments.map(comment =>
                    comment._id === action.payload._id ? action.payload : comment
                );
            })
            .addCase(updateComment.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Delete comment
            .addCase(deleteComment.pending, (state) => {
                state.loading = true;
            })
            .addCase(deleteComment.fulfilled, (state, action) => {
                state.loading = false;
                state.comments = state.comments.filter(
                    comment => comment._id !== action.payload
                );
            })
            .addCase(deleteComment.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Upvote comment
            .addCase(upvoteComment.pending, (state) => {
                state.loading = true;
            })
            .addCase(upvoteComment.fulfilled, (state, action) => {
                state.loading = false;
                state.comments = state.comments.map(comment =>
                    comment._id === action.payload._id ? action.payload : comment
                );
            })
            .addCase(upvoteComment.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Downvote comment
            .addCase(downvoteComment.pending, (state) => {
                state.loading = true;
            })
            .addCase(downvoteComment.fulfilled, (state, action) => {
                state.loading = false;
                state.comments = state.comments.map(comment =>
                    comment._id === action.payload._id ? action.payload : comment
                );
            })
            .addCase(downvoteComment.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});

export const { clearComments, clearError } = commentSlice.actions;
export default commentSlice.reducer; 