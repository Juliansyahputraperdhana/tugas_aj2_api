const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

const app = express();
app.use(cors());
app.use(express.json());

// --- Data dummy (RAM) ---
let siswa = [
  { id: 1, nama: 'Budi', jurusan: 'TJKT' },
  { id: 2, nama: 'Sari', jurusan: 'RPL' },
];
let nextId = 3;

// --- Swagger Setup (pakai JSDoc di file ini, atau bisa import YAML eksternal) ---
const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.3',
    info: { title: 'API Sekolah - Demo', version: '1.0.0' },
    servers: [{ url: 'http://localhost:3000' }],
  },
  apis: ['./index.js'], // ambil anotasi JSDoc dari file ini
});

// --- Endpoint Swagger UI ---
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

/**
 * @openapi
 * /halo:
 *   get:
 *     summary: Sapa pengguna
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 pesan:
 *                   type: string
 */
app.get('/halo', (req, res) => {
  res.json({ pesan: 'Halo dari API Sekolah!' });
});

/**
 * @openapi
 * /siswa:
 *   get:
 *     summary: Ambil daftar siswa
 *     responses:
 *       200:
 *         description: Daftar siswa
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Siswa'
 *   post:
 *     summary: Tambah siswa
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SiswaInput'
 *     responses:
 *       201:
 *         description: Siswa dibuat
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Siswa'
 */
app.get('/siswa', (req, res) => {
  res.json(siswa);
});

app.post('/siswa', (req, res) => {
  const { nama, jurusan } = req.body || {};
  if (!nama || !jurusan) return res.status(400).json({ pesan: 'nama & jurusan wajib' });
  const baru = { id: nextId++, nama, jurusan };
  siswa.push(baru);
  res.status(201).json(baru);
});

/**
 * @openapi
 * /siswa/{id}:
 *   get:
 *     summary: Ambil siswa by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Detail siswa
 *       404:
 *         description: Tidak ditemukan
 *   put:
 *     summary: Perbarui siswa by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SiswaInput'
 *     responses:
 *       200: { description: Diperbarui }
 *   delete:
 *     summary: Hapus siswa by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       204: { description: Dihapus }
 */
app.get('/siswa/:id', (req, res) => {
  const id = Number(req.params.id);
  const item = siswa.find(s => s.id === id);
  if (!item) return res.status(404).json({ pesan: 'Tidak ditemukan' });
  res.json(item);
});

app.put('/siswa/:id', (req, res) => {
  const id = Number(req.params.id);
  const { nama, jurusan } = req.body || {};
  const idx = siswa.findIndex(s => s.id === id);
  if (idx === -1) return res.status(404).json({ pesan: 'Tidak ditemukan' });
  if (!nama || !jurusan) return res.status(400).json({ pesan: 'nama & jurusan wajib' });
  siswa[idx] = { id, nama, jurusan };
  res.json(siswa[idx]);
});

app.delete('/siswa/:id', (req, res) => {
  const id = Number(req.params.id);
  const before = siswa.length;
  siswa = siswa.filter(s => s.id !== id);
  if (siswa.length === before) return res.status(404).json({ pesan: 'Tidak ditemukan' });
  res.status(204).send();
});

// --- Tambahkan skema komponen agar JSDoc mengetahui schema ---
swaggerSpec.components = {
  schemas: {
    Siswa: {
      type: 'object',
      properties: {
        id: { type: 'integer', example: 1 },
        nama: { type: 'string', example: 'Budi' },
        jurusan: { type: 'string', example: 'TJKT' },
      },
    },
    SiswaInput: {
      type: 'object',
      required: ['nama', 'jurusan'],
      properties: {
        nama: { type: 'string' },
        jurusan: { type: 'string' },
      },
    },
  },
};

// --- Start server ---
const PORT = 3000;
app.listen(PORT, () => console.log(`Server jalan di http://localhost:${PORT}\nSwagger UI: http://localhost:${PORT}/api-docs`));