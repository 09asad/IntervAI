const getUser = async (req, res) => {
  if (req.params.userId !== req.user._id.toString()) {
    return res.status(403).json({
      message: 'Access denied'
    });
  }

  res.json(req.user);
};

module.exports = { getUser };