# Azure Blob Storage - Bilder-Upload mit Node.js

Eine vollständige Node.js-Webanwendung zum Hochladen, Anzeigen und Verwalten von Bildern in Azure Blob Storage.

## 📋 Features

- ✅ Bilder per Klick oder Drag & Drop hochladen
- ✅ Automatische Speicherung in Azure Blob Storage
- ✅ Galerie-Ansicht aller hochgeladenen Bilder
- ✅ Bilder löschen
- ✅ Responsive Design
- ✅ Dateigrößen-Limit (5MB)
- ✅ Nur Bild-Dateien erlaubt

## 🚀 Schnellstart

### 1. Voraussetzungen

- Node.js (Version 14 oder höher)
- Ein Azure Storage Account
- Azure Blob Storage Container

### 2. Azure Storage Account erstellen

Falls Sie noch keinen Azure Storage Account haben:

1. Gehen Sie zum [Azure Portal](https://portal.azure.com)
2. Klicken Sie auf "Storage accounts" → "Create"
3. Füllen Sie die erforderlichen Felder aus:
   - **Resource group**: Neue Gruppe erstellen oder existierende wählen
   - **Storage account name**: Eindeutigen Namen eingeben
   - **Region**: Ihre bevorzugte Region
   - **Performance**: Standard
   - **Redundancy**: LRS (günstigste Option für Tests)
4. Klicken Sie auf "Review + create" → "Create"

### 3. Connection String abrufen

1. Öffnen Sie Ihren Storage Account im Azure Portal
2. Gehen Sie zu "Access keys" im linken Menü
3. Kopieren Sie die "Connection string" von key1 oder key2

### 4. Installation

```bash
# Repository klonen oder herunterladen
cd azure-blob-image-upload

# Dependencies installieren
npm install
```

### 5. Konfiguration

Erstellen Sie eine `.env`-Datei im Projektverzeichnis:

```bash
cp .env.example .env
```

Bearbeiten Sie die `.env`-Datei und fügen Sie Ihre Azure-Zugangsdaten ein:

```env
AZURE_STORAGE_CONNECTION_STRING=DefaultEndpointsProtocol=https;AccountName=IHR_ACCOUNT_NAME;AccountKey=IHR_ACCOUNT_KEY;EndpointSuffix=core.windows.net
AZURE_CONTAINER_NAME=images
PORT=3000
```

**Wichtig**: Ersetzen Sie `IHR_ACCOUNT_NAME` und `IHR_ACCOUNT_KEY` mit Ihren tatsächlichen Werten!

### 6. Anwendung starten

```bash
# Produktionsmodus
npm start

# Entwicklungsmodus (mit Auto-Reload)
npm run dev
```

Die Anwendung ist nun erreichbar unter: **http://localhost:3000**

## 📂 Projektstruktur

```
azure-blob-image-upload/
├── server.js              # Express-Server und Azure Blob Logic
├── package.json           # Dependencies
├── .env                   # Konfiguration (nicht im Git!)
├── .env.example          # Beispiel-Konfiguration
├── README.md             # Diese Datei
└── public/
    ├── index.html        # HTML-Struktur
    ├── style.css         # Styling
    └── script.js         # Frontend-JavaScript
```

## 🔧 API-Endpunkte

### Bild hochladen
```
POST /api/upload
Content-Type: multipart/form-data
Body: image (file)
```

### Alle Bilder abrufen
```
GET /api/images
```

### Bild löschen
```
DELETE /api/images/:blobName
```

### Health-Check
```
GET /api/health
```

## 💡 Verwendung

1. **Bild hochladen**:
   - Klicken Sie auf "Bild auswählen" oder
   - Ziehen Sie ein Bild per Drag & Drop in den Upload-Bereich

2. **Bilder ansehen**:
   - Alle hochgeladenen Bilder werden automatisch in der Galerie angezeigt

3. **Bild löschen**:
   - Klicken Sie auf das 🗑️-Symbol beim jeweiligen Bild

## 🔒 Sicherheitshinweise

- **Niemals** die `.env`-Datei ins Git committen!
- Die `.env` ist bereits in `.gitignore` enthalten
- Connection Strings enthalten sensible Zugangsdaten
- Für Produktion: Verwenden Sie Azure Key Vault oder Environment Variables

## 📝 Azure Blob Storage Zugriff

Der Container wird mit öffentlichem Blob-Zugriff erstellt. Das bedeutet:
- ✅ Bilder sind über direkte URL zugänglich
- ✅ Keine Authentifizierung für Bild-Anzeige nötig
- ⚠️ Jeder mit der URL kann das Bild sehen

Für private Bilder, ändern Sie in `server.js`:
```javascript
access: 'private' // statt 'blob'
```

Dann benötigen Sie SAS-Tokens für den Zugriff.

## 🐛 Troubleshooting

### "Azure Storage ist nicht konfiguriert"
- Prüfen Sie, ob die `.env`-Datei existiert
- Überprüfen Sie die Connection String Syntax
- Stellen Sie sicher, dass keine Leerzeichen am Anfang/Ende sind

### "Fehler beim Hochladen"
- Prüfen Sie die Datei-Größe (max. 5MB)
- Stellen Sie sicher, dass es eine Bild-Datei ist
- Überprüfen Sie die Azure-Zugriffsrechte

### Container wird nicht erstellt
- Überprüfen Sie die Berechtigungen Ihres Storage Accounts
- Erstellen Sie den Container manuell im Azure Portal

## 📦 Dependencies

- **express**: Web-Server
- **multer**: Datei-Upload Handling
- **@azure/storage-blob**: Azure Blob Storage SDK
- **dotenv**: Umgebungsvariablen laden

## 📄 Lizenz

MIT

## 👨‍💻 Entwicklung

Für die Entwicklung mit Auto-Reload:

```bash
npm run dev
```

## 🌐 Deployment

Für das Deployment auf Azure App Service, Heroku oder anderen Plattformen:

1. Setzen Sie die Environment Variables in der Plattform-Konfiguration
2. Stellen Sie sicher, dass `PORT` als Environment Variable gesetzt ist
3. Die Anwendung verwendet automatisch den bereitgestellten Port

---

**Viel Erfolg mit Ihrer Bilder-Upload-Anwendung! 🎉**
