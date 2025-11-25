const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const http = require('http');
const WebSocket = require('ws');
const app = express();
const PORT = 3000;

// Tạo HTTP server và WebSocket server
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Lưu trữ tất cả WebSocket clients
const clients = new Set();

// Middleware
app.use(express.json());
app.use(express.static(__dirname)); // Serve static files

// CORS middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

// Initialize Supabase Client
const SUPABASE_URL = 'https://prltxschfibxpdhuosbd.supabase.co';
const SUPABASE_KEY = 'sb_secret_2HnO140jeqjL4fupW4S1AA_80bdHji-';
const TABLE_NAME = 'soil';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// WebSocket connection handler
wss.on('connection', (ws) => {
  console.log('Client connected');
  clients.add(ws);

  ws.on('close', () => {
    console.log('Client disconnected');
    clients.delete(ws);
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});

// Hàm gửi realtime notification tới tất cả clients
function broadcastUpdate(type, data) {
  const message = JSON.stringify({ type, data, timestamp: new Date().toISOString() });
  clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

// GET - Lấy toàn bộ dữ liệu
app.get('/api/data', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select('*')
      .order('id', { ascending: true });

    if (error) throw error;

    res.json({
      success: true,
      data: data,
      count: data.length,
      message: 'Lấy toàn bộ dữ liệu thành công'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy dữ liệu',
      error: error.message
    });
  }
});

// GET - Lấy dữ liệu theo id
app.get('/api/data/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({
        success: false,
        message: `Không tìm thấy dữ liệu với id: ${id}`
      });
    }

    res.json({
      success: true,
      data: data,
      message: 'Lấy dữ liệu thành công'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy dữ liệu',
      error: error.message
    });
  }
});

// POST - Thêm record mới
app.post('/api/data', async (req, res) => {
  try {
    const { moist } = req.body;

    if (moist === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp "moist"'
      });
    }

    const { data, error } = await supabase
      .from(TABLE_NAME)
      .insert([{ moist: moist }])
      .select();

    if (error) throw error;

    const newRecord = data[0];

    // Gửi realtime notification
    broadcastUpdate('data_added', newRecord);

    res.json({
      success: true,
      message: 'Dữ liệu được lưu thành công',
      data: newRecord
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi thêm dữ liệu',
      error: error.message
    });
  }
});

// PUT - Cập nhật dữ liệu
app.put('/api/data/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { moist } = req.body;

    if (moist === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp "moist"'
      });
    }

    const { data, error } = await supabase
      .from(TABLE_NAME)
      .update({ moist: moist })
      .eq('id', id)
      .select();

    if (error) throw error;

    if (!data || data.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Không tìm thấy dữ liệu với id: ${id}`
      });
    }

    const updatedRecord = data[0];

    // Gửi realtime notification
    broadcastUpdate('data_updated', updatedRecord);

    res.json({
      success: true,
      message: 'Dữ liệu được cập nhật thành công',
      data: updatedRecord
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật dữ liệu',
      error: error.message
    });
  }
});

// DELETE - Xóa dữ liệu
app.delete('/api/data/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { data: deletedData, error } = await supabase
      .from(TABLE_NAME)
      .delete()
      .eq('id', id)
      .select();

    if (error) throw error;

    if (!deletedData || deletedData.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Không tìm thấy dữ liệu với id: ${id}`
      });
    }

    const deletedRecord = deletedData[0];

    // Gửi realtime notification
    broadcastUpdate('data_deleted', { id: deletedRecord.id });

    res.json({
      success: true,
      message: `Xóa dữ liệu với id "${id}" thành công`,
      data: deletedRecord
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi khi xóa dữ liệu',
      error: error.message
    });
  }
});

// Server listening
server.listen(PORT, () => {
  console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
