const express = require('express');
const { getBoardColumns, getCardsByColumn } = require('../db');

const router = express.Router();

router.get('/:id/columns', (req, res) => {
  const boardId = Number(req.params.id);
  const columns = getBoardColumns(boardId).map((column) => ({
    ...column,
    cards: getCardsByColumn(column.id),
  }));

  return res.json(columns);
});

module.exports = router;
