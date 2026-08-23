const Zone = require('../models/Zone');

async function getZones(req, res) {
  try {
    const zones = await Zone.find().sort({ name: 1 });
    return res.json(zones);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to fetch zones' });
  }
}

async function createZone(req, res) {
  try {
    const { name, areas, description } = req.body;

    if (!name || !areas || !Array.isArray(areas) || areas.length === 0) {
      return res.status(400).json({ message: 'Zone name and at least one area/pincode are required' });
    }

    const zone = await Zone.create({
      name,
      areas: areas.map((area) => String(area).trim()),
      description,
    });

    return res.status(201).json({ message: 'Zone created successfully', zone });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to create zone' });
  }
}

async function updateZone(req, res) {
  try {
    const zone = await Zone.findById(req.params.id);
    if (!zone) {
      return res.status(404).json({ message: 'Zone not found' });
    }

    const { name, areas, description } = req.body;
    if (name) zone.name = name;
    if (areas) zone.areas = areas.map((area) => String(area).trim());
    if (description !== undefined) zone.description = description;

    await zone.save();
    return res.json({ message: 'Zone updated successfully', zone });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to update zone' });
  }
}

async function deleteZone(req, res) {
  try {
    const zone = await Zone.findByIdAndDelete(req.params.id);
    if (!zone) {
      return res.status(404).json({ message: 'Zone not found' });
    }
    return res.json({ message: 'Zone deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to delete zone' });
  }
}

module.exports = { getZones, createZone, updateZone, deleteZone };
