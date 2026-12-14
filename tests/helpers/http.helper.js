const buildRes = () => ({
    headersSent: false,
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
});

module.exports = { buildRes };
