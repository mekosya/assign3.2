const express = require('express');
const { ObjectId } = require('mongodb');
const { getDB } = require('../database/db');

const router = express.Router();

function isValidId(id) {
  return ObjectId.isValid(id);
}

function parseProjection(fields) {
  if (!fields) return null;
  const projection = {};
  String(fields)
    .split(',')
    .map((f) => f.trim())
    .filter(Boolean)
    .forEach((f) => {
      projection[f] = 1;
    });
  if (!Object.keys(projection).length) return null;
  return projection;
}

router.get('/', async (req, res) => {
  try {
    const db = getDB();
    const query = {};

    if (req.query.category) query.category = String(req.query.category);
    if (req.query.status) query.status = String(req.query.status);
    if (req.query.difficulty) query.difficulty = String(req.query.difficulty);
    if (req.query.q) query.title = { $regex: String(req.query.q), $options: 'i' };

    const sortBy = req.query.sortBy ? String(req.query.sortBy) : 'createdAt';
    const order = String(req.query.order).toLowerCase() === 'asc' ? 1 : -1;
    const sort = { [sortBy]: order };

    const projection = parseProjection(req.query.fields);
    const limit = Math.min(parseInt(req.query.limit, 10) || 50, 200);
    const skip = parseInt(req.query.skip, 10) || 0;

    const cursor = db.collection('goals').find(query);
    if (projection) cursor.project(projection);
    cursor.sort(sort).skip(skip).limit(limit);

    const goals = await cursor.toArray();
    res.status(200).json(goals);
  } catch (err) {
    res.status(500).json({ error: 'Server or database error' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;

    if (!isValidId(id)) return res.status(400).json({ error: 'Invalid id' });

    const goal = await db.collection('goals').findOne({ _id: new ObjectId(id) });
    if (!goal) return res.status(404).json({ error: 'Record does not exist' });

    res.status(200).json(goal);
  } catch (err) {
    res.status(500).json({ error: 'Server or database error' });
  }
});

router.post('/', async (req, res) => {
  try {
    const db = getDB();
    const { title, category, status, difficulty, xp } = req.body || {};

    if (!title || !category) {
      return res.status(400).json({ error: 'Missing required fields: title, category' });
    }

    const doc = {
      title: String(title),
      category: String(category),
      status: status ? String(status) : 'active',
      difficulty: difficulty ? String(difficulty) : 'medium',
      xp: Number.isFinite(Number(xp)) ? Number(xp) : 10,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection('goals').insertOne(doc);
    res.status(201).json({ _id: result.insertedId, ...doc });
  } catch (err) {
    res.status(500).json({ error: 'Server or database error' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;

    if (!isValidId(id)) return res.status(400).json({ error: 'Invalid id' });
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ error: 'Invalid update body' });
    }

    const update = { ...req.body, updatedAt: new Date() };
    delete update._id;

    const result = await db
      .collection('goals')
      .updateOne({ _id: new ObjectId(id) }, { $set: update });

    if (result.matchedCount === 0) return res.status(404).json({ error: 'Record does not exist' });

    const goal = await db.collection('goals').findOne({ _id: new ObjectId(id) });
    res.status(200).json(goal);
  } catch (err) {
    res.status(500).json({ error: 'Server or database error' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;

    if (!isValidId(id)) return res.status(400).json({ error: 'Invalid id' });

    const result = await db.collection('goals').deleteOne({ _id: new ObjectId(id) });
    if (result.deletedCount === 0) return res.status(404).json({ error: 'Record does not exist' });

    res.status(200).json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server or database error' });
  }
});

module.exports = router;
