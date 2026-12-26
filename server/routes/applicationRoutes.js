import { Router } from 'express';
import {
  createApplication,
  deleteApplication,
  getApplication,
  listApplications,
  updateApplication,
  updateApplicationStatus,
} from '../controllers/applicationController.js';
import { validateObjectId } from '../middleware/validateObjectId.js';

const router = Router();

router.param('id', validateObjectId);

router.route('/').get(listApplications).post(createApplication);
router.route('/:id').get(getApplication).put(updateApplication).delete(deleteApplication);
router.patch('/:id/status', updateApplicationStatus);

export default router;
