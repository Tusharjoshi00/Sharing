const Subject = require('../models/Subject');

// ADD or UPDATE SUBJECT
const saveSubject = async (req, res) => {
  try {
    const { id, name, classes, area, addInExam, type, schoolId } = req.body;

    if (!name || !name.trim() || !schoolId) {
      return res.status(400).json({ message: 'Subject name and School ID are required' });
    }

    // UPDATE
    if (id) {
      const updated = await Subject.findByIdAndUpdate(
        id,
        {
          name: name.trim(),
          classes: classes || [],
          area,
          addInExam,
          type
          // Note: schoolId shouldn't typically change on update
        },
        { new: true }
      );

      if (!updated) {
        return res.status(404).json({ message: 'Subject not found' });
      }

      return res.json({ success: true, subject: updated });
    }

    // CREATE
    const exists = await Subject.findOne({ schoolId, name: name.trim() });
    if (exists) {
      return res.status(400).json({ message: 'Subject already exists for this school' });
    }

    const subject = new Subject({
      schoolId,
      name: name.trim(),
      classes: classes || [],
      area,
      addInExam,
      type
    });

    await subject.save();
    res.status(201).json({ success: true, subject });

  } catch (err) {
    console.error('Subject Save Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET ALL SUBJECTS
const getAllSubjects = async (req, res) => {
  try {
    const { schoolId, className } = req.params.schoolId ? req.params : req.query;
    if (!schoolId) {
      return res.status(400).json({ message: 'School ID required' });
    }

    let query = { schoolId };

    // If className is provided, filter subjects assigned to that class
    if (className) {
      query.classes = { $in: [className] };
    }

    const subjects = await Subject.find(query).sort({ name: 1 });
    res.json(subjects);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// DELETE SUBJECT
const deleteSubject = async (req, res) => {
  try {
    await Subject.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  saveSubject,
  getAllSubjects,
  deleteSubject
};