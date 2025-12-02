const express = require('express');
const multer = require('multer');
const { BlobServiceClient } = require('@azure/storage-blob');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Azure Blob Storage Konfiguration
const AZURE_STORAGE_CONNECTION_STRING = process.env.AZURE_STORAGE_CONNECTION_STRING;
const CONTAINER_NAME = process.env.AZURE_CONTAINER_NAME || 'images';

// Multer für In-Memory Upload konfigurieren
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    // Nur Bilder erlauben
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Nur Bilddateien sind erlaubt!'), false);
    }
  }
});

// Statische Dateien bereitstellen
app.use(express.static('public'));
app.use(express.json());

// Azure Blob Service Client initialisieren
let blobServiceClient;
try {
  if (!AZURE_STORAGE_CONNECTION_STRING) {
    console.warn('WARNUNG: AZURE_STORAGE_CONNECTION_STRING ist nicht gesetzt!');
  } else {
    blobServiceClient = BlobServiceClient.fromConnectionString(AZURE_STORAGE_CONNECTION_STRING);
  }
} catch (error) {
  console.error('Fehler beim Initialisieren des Azure Blob Service Client:', error.message);
}

// Container erstellen, falls nicht vorhanden
async function ensureContainer() {
  if (!blobServiceClient) {
    throw new Error('Azure Blob Service Client ist nicht initialisiert');
  }
  const containerClient = blobServiceClient.getContainerClient(CONTAINER_NAME);
  await containerClient.createIfNotExists({
    access: 'blob' // Öffentlicher Zugriff für Blobs
  });
  return containerClient;
}

// Route: Bild hochladen
app.post('/api/upload', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Keine Datei hochgeladen' });
    }

    if (!blobServiceClient) {
      return res.status(500).json({ error: 'Azure Storage ist nicht konfiguriert' });
    }

    const containerClient = await ensureContainer();

    // Eindeutigen Dateinamen generieren
    const blobName = `${Date.now()}-${req.file.originalname}`;
    const blockBlobClient = containerClient.getBlockBlobClient(blobName);

    // Bild zu Azure Blob Storage hochladen
    await blockBlobClient.uploadData(req.file.buffer, {
      blobHTTPHeaders: {
        blobContentType: req.file.mimetype
      }
    });

    // URL des hochgeladenen Bildes
    const imageUrl = blockBlobClient.url;

    res.json({
      success: true,
      message: 'Bild erfolgreich hochgeladen',
      imageUrl: imageUrl,
      blobName: blobName
    });

  } catch (error) {
    console.error('Upload-Fehler:', error);
    res.status(500).json({
      error: 'Fehler beim Hochladen des Bildes',
      details: error.message
    });
  }
});

// Route: Alle Bilder auflisten
app.get('/api/images', async (req, res) => {
  try {
    if (!blobServiceClient) {
      return res.status(500).json({ error: 'Azure Storage ist nicht konfiguriert' });
    }

    const containerClient = await ensureContainer();
    const images = [];

    // Alle Blobs im Container auflisten
    for await (const blob of containerClient.listBlobsFlat()) {
      const blobClient = containerClient.getBlobClient(blob.name);
      images.push({
        name: blob.name,
        url: blobClient.url,
        size: blob.properties.contentLength,
        lastModified: blob.properties.lastModified
      });
    }

    // Nach Datum sortieren (neueste zuerst)
    images.sort((a, b) => b.lastModified - a.lastModified);

    res.json({ images });

  } catch (error) {
    console.error('Fehler beim Abrufen der Bilder:', error);
    res.status(500).json({
      error: 'Fehler beim Abrufen der Bilder',
      details: error.message
    });
  }
});

// Route: Bild löschen
app.delete('/api/images/:blobName', async (req, res) => {
  try {
    if (!blobServiceClient) {
      return res.status(500).json({ error: 'Azure Storage ist nicht konfiguriert' });
    }

    const containerClient = await ensureContainer();
    const blobName = decodeURIComponent(req.params.blobName);
    const blockBlobClient = containerClient.getBlockBlobClient(blobName);

    await blockBlobClient.delete();

    res.json({
      success: true,
      message: 'Bild erfolgreich gelöscht'
    });

  } catch (error) {
    console.error('Fehler beim Löschen:', error);
    res.status(500).json({
      error: 'Fehler beim Löschen des Bildes',
      details: error.message
    });
  }
});

// Health-Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    azureConfigured: !!blobServiceClient,
    containerName: CONTAINER_NAME
  });
});

app.listen(port, () => {
  console.log(`Server läuft auf http://localhost:${port}`);
  console.log(`Azure Container: ${CONTAINER_NAME}`);
  if (!blobServiceClient) {
    console.log('\n⚠️  WICHTIG: Bitte .env-Datei mit Azure-Zugangsdaten erstellen!\n');
  }
});
