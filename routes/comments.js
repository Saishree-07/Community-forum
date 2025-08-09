const express = require('express');
const router = express.Router();
const { check, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const Comment = require('../models/Comment');
const Post = require('../models/Post');

// @route   POST api/comments/:post_id
// @desc    Create a comment
// @access  Private
router.post('/:post_id', [
    auth,
    [
        check('content', 'Content is required').not().isEmpty()
    ]
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {
        const post = await Post.findById(req.params.post_id);
        if (!post) {
            return res.status(404).json({ msg: 'Post not found' });
        }

        const newComment = new Comment({
            content: req.body.content,
            author: req.user.id,
            post: req.params.post_id,
            parentComment: req.body.parentComment || null
        });

        const comment = await newComment.save();
        
        // Add comment to post's comments array
        post.comments.push(comment._id);
        await post.save();

        // Populate author information
        await comment.populate('author', 'username');
        
        res.json(comment);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Post not found' });
        }
        res.status(500).send('Server Error');
    }
});

// @route   GET api/comments/post/:post_id
// @desc    Get all comments for a post
// @access  Public
router.get('/post/:post_id', async (req, res) => {
    try {
        const comments = await Comment.find({ post: req.params.post_id })
            .sort({ createdAt: -1 })
            .populate('author', 'username')
            .populate({
                path: 'parentComment',
                populate: {
                    path: 'author',
                    select: 'username'
                }
            });
        res.json(comments);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT api/comments/:id
// @desc    Update a comment
// @access  Private
router.put('/:id', auth, async (req, res) => {
    try {
        let comment = await Comment.findById(req.params.id);

        if (!comment) {
            return res.status(404).json({ msg: 'Comment not found' });
        }

        // Make sure user owns comment
        if (comment.author.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        comment = await Comment.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true }
        ).populate('author', 'username');

        res.json(comment);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Comment not found' });
        }
        res.status(500).send('Server Error');
    }
});

// Helper function to recursively delete child comments with error logging
async function deleteChildComments(parentId) {
    try {
        const children = await Comment.find({ parentComment: parentId });
        for (const child of children) {
            await deleteChildComments(child._id);
            await Comment.deleteOne({ _id: child._id });
        }
    } catch (err) {
        console.error('Error in deleteChildComments for parentId:', parentId, err);
        throw err;
    }
}

// @route   DELETE api/comments/:id
// @desc    Delete a comment (and all its child comments)
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);

        if (!comment) {
            return res.status(404).json({ msg: 'Comment not found' });
        }

        // Make sure user owns comment
        if (comment.author.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        // Remove comment from post's comments array
        const post = await Post.findById(comment.post);
        if (post) {
            post.comments = post.comments.filter(
                commentId => commentId.toString() !== req.params.id
            );
            await post.save();
        }

        // Recursively delete all child comments
        await deleteChildComments(comment._id);

        await Comment.deleteOne({ _id: comment._id });

        res.json({ msg: 'Comment removed' });
    } catch (err) {
        console.error('Error deleting comment:', err);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Comment not found' });
        }
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
});

// @route   PUT api/comments/upvote/:id
// @desc    Upvote a comment (Instagram-style: unlimited likes)
// @access  Private
router.put('/upvote/:id', auth, async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);

        if (!comment) {
            return res.status(404).json({ msg: 'Comment not found' });
        }

        // Instagram-style: just increment score
        comment.score = (typeof comment.score === 'number' ? comment.score : 0) + 1;
        await comment.save();
        res.json(comment);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Comment not found' });
        }
        res.status(500).send('Server Error');
    }
});

// @route   PUT api/comments/downvote/:id
// @desc    Downvote a comment (Instagram-style: unlimited dislikes)
// @access  Private
router.put('/downvote/:id', auth, async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);

        if (!comment) {
            return res.status(404).json({ msg: 'Comment not found' });
        }

        // Instagram-style: just decrement score
        comment.score = (typeof comment.score === 'number' ? comment.score : 0) - 1;
        await comment.save();
        res.json(comment);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Comment not found' });
        }
        res.status(500).send('Server Error');
    }
});

module.exports = router; 