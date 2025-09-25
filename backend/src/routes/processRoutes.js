const express = require('express');
const ProcessController = require('../controllers/processController');

const router = express.Router();

router.get('/', ProcessController.getAllProcesses);
router.get('/:id', ProcessController.getProcessById);
router.post('/', ProcessController.createProcess);
router.put('/:id', ProcessController.updateProcess);
router.delete('/:id', ProcessController.deleteProcess);

router.post('/:id/steps', ProcessController.addStep);
router.put('/steps/:stepId/status', ProcessController.updateStepStatus);

router.get('/:id/history', ProcessController.getProcessHistory);
router.get('/blockchain/validate', ProcessController.validateBlockchain);

module.exports = router;