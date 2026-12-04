const express = require('express');
const router = express.Router();
const projectController = require('../../controller/projectController');
const { authenticate, authorize } = require('../../middleware');

router.get('/', projectController.getAllProjects);
router.get('/:id', projectController.getProjectById);

router.post('/', authenticate, authorize('charity'), projectController.createProject);
router.put('/:id', authenticate, authorize('charity'), projectController.updateProject);

module.exports = router;