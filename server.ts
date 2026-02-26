import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("hospital_pos.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL, -- 'Hospital' or 'Pharmacy'
    price REAL NOT NULL,
    stock INTEGER DEFAULT 0,
    unit TEXT,
    min_stock INTEGER DEFAULT 5,
    discount_pct REAL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS sales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    total REAL NOT NULL,
    discount REAL DEFAULT 0,
    section TEXT NOT NULL, -- 'Hospital' or 'Pharmacy'
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS sale_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sale_id INTEGER,
    item_id INTEGER,
    quantity INTEGER,
    price REAL,
    FOREIGN KEY(sale_id) REFERENCES sales(id),
    FOREIGN KEY(item_id) REFERENCES items(id)
  );

  CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    description TEXT NOT NULL,
    amount REAL NOT NULL,
    date DATE DEFAULT CURRENT_DATE,
    section TEXT NOT NULL -- 'Hospital' or 'Pharmacy'
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'admin'
  );

  CREATE TABLE IF NOT EXISTS doctors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    specialization TEXT NOT NULL,
    experience TEXT,
    image_url TEXT,
    status TEXT DEFAULT 'active'
  );

  CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_name TEXT NOT NULL,
    patient_email TEXT,
    patient_phone TEXT,
    doctor_id INTEGER,
    appointment_date DATETIME,
    status TEXT DEFAULT 'pending',
    message TEXT,
    FOREIGN KEY(doctor_id) REFERENCES doctors(id)
  );

  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL,
    icon TEXT
  );

  CREATE TABLE IF NOT EXISTS demands (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    item_name TEXT NOT NULL,
    quantity INTEGER,
    status TEXT DEFAULT 'pending',
    requested_by TEXT,
    date DATE DEFAULT CURRENT_DATE
  );

  CREATE TABLE IF NOT EXISTS inquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT,
    subject TEXT,
    message TEXT,
    date DATE DEFAULT CURRENT_DATE
  );
`);

// Seed initial admin if not exists
const adminExists = db.prepare("SELECT * FROM users WHERE username = 'admin'").get();
if (!adminExists) {
  db.prepare("INSERT INTO users (username, password, role) VALUES (?, ?, ?)").run('admin', 'admin123', 'admin');
}

// Migration for existing databases
try {
  db.prepare("ALTER TABLE items ADD COLUMN discount_pct REAL DEFAULT 0").run();
} catch (e) {}
try {
  db.prepare("ALTER TABLE sales ADD COLUMN discount REAL DEFAULT 0").run();
} catch (e) {}

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Routes
  
  // Auth
  app.post("/api/login", (req, res) => {
    const { username, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE username = ? AND password = ?").get(username, password) as any;
    if (user) {
      res.json({ id: user.id, username: user.username, role: user.role });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  // Doctors
  app.get("/api/doctors", (req, res) => {
    const doctors = db.prepare("SELECT * FROM doctors").all();
    res.json(doctors);
  });

  app.post("/api/doctors", (req, res) => {
    const { name, specialization, experience, image_url } = req.body;
    const info = db.prepare(
      "INSERT INTO doctors (name, specialization, experience, image_url) VALUES (?, ?, ?, ?)"
    ).run(name, specialization, experience, image_url);
    res.json({ id: info.lastInsertRowid });
  });

  app.put("/api/doctors/:id", (req, res) => {
    const { name, specialization, experience, image_url, status } = req.body;
    db.prepare(
      "UPDATE doctors SET name = ?, specialization = ?, experience = ?, image_url = ?, status = ? WHERE id = ?"
    ).run(name, specialization, experience, image_url, status, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/doctors/:id", (req, res) => {
    db.prepare("DELETE FROM doctors WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Appointments
  app.get("/api/appointments", (req, res) => {
    const appointments = db.prepare(`
      SELECT a.*, d.name as doctor_name 
      FROM appointments a 
      LEFT JOIN doctors d ON a.doctor_id = d.id 
      ORDER BY a.appointment_date DESC
    `).all();
    res.json(appointments);
  });

  app.post("/api/appointments", (req, res) => {
    const { patient_name, patient_email, patient_phone, doctor_id, appointment_date, message } = req.body;
    const info = db.prepare(
      "INSERT INTO appointments (patient_name, patient_email, patient_phone, doctor_id, appointment_date, message) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(patient_name, patient_email, patient_phone, doctor_id, appointment_date, message);
    res.json({ id: info.lastInsertRowid });
  });

  app.put("/api/appointments/:id/status", (req, res) => {
    const { status } = req.body;
    db.prepare("UPDATE appointments SET status = ? WHERE id = ?").run(status, req.params.id);
    res.json({ success: true });
  });

  // Services
  app.get("/api/services", (req, res) => {
    const services = db.prepare("SELECT * FROM services").all();
    res.json(services);
  });

  app.post("/api/services", (req, res) => {
    const { name, description, price, icon } = req.body;
    const info = db.prepare(
      "INSERT INTO services (name, description, price, icon) VALUES (?, ?, ?, ?)"
    ).run(name, description, price, icon);
    res.json({ id: info.lastInsertRowid });
  });

  // Demands
  app.get("/api/demands", (req, res) => {
    const demands = db.prepare("SELECT * FROM demands ORDER BY date DESC").all();
    res.json(demands);
  });

  app.post("/api/demands", (req, res) => {
    const { item_name, quantity, requested_by } = req.body;
    const info = db.prepare(
      "INSERT INTO demands (item_name, quantity, requested_by) VALUES (?, ?, ?)"
    ).run(item_name, quantity, requested_by);
    res.json({ id: info.lastInsertRowid });
  });

  app.put("/api/demands/:id/status", (req, res) => {
    const { status } = req.body;
    db.prepare("UPDATE demands SET status = ? WHERE id = ?").run(status, req.params.id);
    res.json({ success: true });
  });

  // Inquiries
  app.get("/api/inquiries", (req, res) => {
    const inquiries = db.prepare("SELECT * FROM inquiries ORDER BY date DESC").all();
    res.json(inquiries);
  });

  app.post("/api/inquiries", (req, res) => {
    const { name, email, subject, message } = req.body;
    const info = db.prepare(
      "INSERT INTO inquiries (name, email, subject, message) VALUES (?, ?, ?, ?)"
    ).run(name, email, subject, message);
    res.json({ id: info.lastInsertRowid });
  });

  // Items
  app.get("/api/items", (req, res) => {
    const section = req.query.section;
    let items;
    if (section) {
      items = db.prepare("SELECT * FROM items WHERE category = ?").all(section);
    } else {
      items = db.prepare("SELECT * FROM items").all();
    }
    res.json(items);
  });

  app.post("/api/items", (req, res) => {
    const { name, category, price, stock, unit, min_stock, discount_pct } = req.body;
    const info = db.prepare(
      "INSERT INTO items (name, category, price, stock, unit, min_stock, discount_pct) VALUES (?, ?, ?, ?, ?, ?, ?)"
    ).run(name, category, price, stock, unit, min_stock, discount_pct || 0);
    res.json({ id: info.lastInsertRowid });
  });

  app.put("/api/items/:id", (req, res) => {
    const { name, price, stock, unit, min_stock, discount_pct } = req.body;
    db.prepare(
      "UPDATE items SET name = ?, price = ?, stock = ?, unit = ?, min_stock = ?, discount_pct = ? WHERE id = ?"
    ).run(name, price, stock, unit, min_stock, discount_pct || 0, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/items/:id", (req, res) => {
    db.prepare("DELETE FROM items WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Sales
  app.get("/api/sales", (req, res) => {
    const section = req.query.section;
    let sales;
    if (section) {
      sales = db.prepare("SELECT * FROM sales WHERE section = ? ORDER BY timestamp DESC").all(section);
    } else {
      sales = db.prepare("SELECT * FROM sales ORDER BY timestamp DESC").all();
    }
    res.json(sales);
  });

  app.post("/api/sales", (req, res) => {
    const { total, discount, section, items } = req.body;
    
    const transaction = db.transaction(() => {
      const saleInfo = db.prepare(
        "INSERT INTO sales (total, discount, section) VALUES (?, ?, ?)"
      ).run(total, discount || 0, section);
      
      const saleId = saleInfo.lastInsertRowid;
      
      const insertItem = db.prepare(
        "INSERT INTO sale_items (sale_id, item_id, quantity, price) VALUES (?, ?, ?, ?)"
      );
      const updateStock = db.prepare(
        "UPDATE items SET stock = stock - ? WHERE id = ?"
      );
      
      for (const item of items) {
        insertItem.run(saleId, item.id, item.quantity, item.price);
        updateStock.run(item.quantity, item.id);
      }
      
      return saleId;
    });
    
    try {
      const id = transaction();
      res.json({ id });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // Expenses
  app.get("/api/expenses", (req, res) => {
    const section = req.query.section;
    let expenses;
    if (section) {
      expenses = db.prepare("SELECT * FROM expenses WHERE section = ? ORDER BY date DESC").all(section);
    } else {
      expenses = db.prepare("SELECT * FROM expenses ORDER BY date DESC").all();
    }
    res.json(expenses);
  });

  app.post("/api/expenses", (req, res) => {
    const { description, amount, section, date } = req.body;
    const info = db.prepare(
      "INSERT INTO expenses (description, amount, section, date) VALUES (?, ?, ?, ?)"
    ).run(description, amount, section, date || new Date().toISOString().split('T')[0]);
    res.json({ id: info.lastInsertRowid });
  });

  // Dashboard Stats
  app.get("/api/stats", (req, res) => {
    const section = req.query.section;
    const where = section ? "WHERE section = ?" : "";
    const itemWhere = section ? "WHERE category = ?" : "";
    
    const totalSales = db.prepare(`SELECT SUM(total) as total FROM sales ${where}`).get(section || undefined) as any;
    const totalExpenses = db.prepare(`SELECT SUM(amount) as total FROM expenses ${where}`).get(section || undefined) as any;
    const lowStockCount = db.prepare(`SELECT COUNT(*) as count FROM items ${itemWhere} ${section ? 'AND' : 'WHERE'} stock <= min_stock`).get(section || undefined) as any;
    
    res.json({
      totalSales: totalSales?.total || 0,
      totalExpenses: totalExpenses?.total || 0,
      lowStockCount: lowStockCount?.count || 0
    });
  });

  // Inventory Suggestions
  app.get("/api/inventory/suggestions", (req, res) => {
    const section = req.query.section;
    const itemWhere = section ? "WHERE category = ?" : "";
    
    const suggestions = db.prepare(`
      SELECT 
        i.id, 
        i.name, 
        i.stock, 
        i.min_stock, 
        i.unit,
        COALESCE(SUM(si.quantity), 0) as monthly_sales
      FROM items i
      LEFT JOIN sale_items si ON i.id = si.item_id
      LEFT JOIN sales s ON si.sale_id = s.id AND s.timestamp >= date('now', '-30 days')
      ${itemWhere}
      GROUP BY i.id
    `).all(section || undefined) as any[];

    const processedSuggestions = suggestions.map(item => {
      const targetStock = Math.max(item.min_stock * 2, Math.ceil(item.monthly_sales * 1.2));
      const suggestedQuantity = Math.max(0, targetStock - item.stock);
      
      return {
        ...item,
        suggestedQuantity,
        priority: item.stock <= 0 ? 'Urgent' : (item.stock <= item.min_stock ? 'High' : 'Medium')
      };
    }).filter(item => item.suggestedQuantity > 0)
      .sort((a, b) => {
        const priorityMap: any = { 'Urgent': 0, 'High': 1, 'Medium': 2 };
        return priorityMap[a.priority] - priorityMap[b.priority];
      });

    res.json(processedSuggestions);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
