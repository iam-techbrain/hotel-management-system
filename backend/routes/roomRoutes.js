import { Router } from 'express';
import {
  listRooms,
  getRoomByNumber,
  updateRoomStatus,
} from '../models/roomModel.js';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const rooms = await listRooms();
    res.json(rooms);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:number', async (req, res) => {
  try {
    const room = await getRoomByNumber(req.params.number);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }
    res.json(room);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:number/status', async (req, res) => {
  try {
    const { status, housekeepingNote } = req.body;
    if (!status) {
      return res.status(400).json({ error: 'status is required' });
    }
    const updated = await updateRoomStatus(
      req.params.number,
      status,
      housekeepingNote
    );
    if (!updated) {
      return res.status(404).json({ error: 'Room not found' });
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
