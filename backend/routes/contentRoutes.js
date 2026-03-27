const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

// Casting
const castingRouter = express.Router();
const { getAll: getCasting, create: createCasting, apply, remove: removeCasting } = require('../controllers/castingController');
castingRouter.get('/',           getCasting);
castingRouter.post('/',          protect, adminOnly, createCasting);
castingRouter.post('/:id/apply', protect, apply);
castingRouter.delete('/:id',     protect, adminOnly, removeCasting);

// Events
const eventRouter = express.Router();
const { getAll: getEvents, create: createEvent, toggleInterest, remove: removeEvent } = require('../controllers/eventController');
eventRouter.get('/',                  getEvents);
eventRouter.post('/',                 protect, adminOnly, createEvent);
eventRouter.post('/:id/interest',     protect, toggleInterest);
eventRouter.delete('/:id',            protect, adminOnly, removeEvent);

// Blog
const blogRouter = express.Router();
const { getAll: getBlogs, getOne, create: createBlog, toggleLike, remove: removeBlog } = require('../controllers/blogController');
blogRouter.get('/',           getBlogs);
blogRouter.get('/:id',        getOne);
blogRouter.post('/',          protect, adminOnly, createBlog);
blogRouter.post('/:id/like',  protect, toggleLike);
blogRouter.delete('/:id',     protect, adminOnly, removeBlog);

module.exports = { castingRouter, eventRouter, blogRouter };
