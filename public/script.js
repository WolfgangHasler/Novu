// DOM-Elemente
const fileInput = document.getElementById('fileInput');
const uploadBox = document.getElementById('uploadBox');
const uploadStatus = document.getElementById('uploadStatus');
const gallery = document.getElementById('gallery');
const loadingIndicator = document.getElementById('loadingIndicator');

// Event-Listener
fileInput.addEventListener('change', handleFileSelect);
uploadBox.addEventListener('click', () => fileInput.click());

// Drag & Drop
uploadBox.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadBox.classList.add('dragover');
});

uploadBox.addEventListener('dragleave', () => {
    uploadBox.classList.remove('dragover');
});

uploadBox.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadBox.classList.remove('dragover');

    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFileUpload(files[0]);
    }
});

// Datei ausgewählt
function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file) {
        handleFileUpload(file);
    }
}

// Datei hochladen
async function handleFileUpload(file) {
    // Validierung
    if (!file.type.startsWith('image/')) {
        showStatus('Bitte wählen Sie eine Bilddatei aus!', 'error');
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        showStatus('Die Datei ist zu groß! Maximum: 5MB', 'error');
        return;
    }

    // FormData erstellen
    const formData = new FormData();
    formData.append('image', file);

    // Upload starten
    showStatus('Wird hochgeladen...', 'info');

    try {
        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData
        });

        const result = await response.json();

        if (response.ok && result.success) {
            showStatus(`✅ ${file.name} erfolgreich hochgeladen!`, 'success');
            fileInput.value = ''; // Input zurücksetzen
            loadImages(); // Galerie aktualisieren
        } else {
            showStatus(`❌ Fehler: ${result.error || 'Upload fehlgeschlagen'}`, 'error');
        }

    } catch (error) {
        console.error('Upload-Fehler:', error);
        showStatus('❌ Netzwerkfehler beim Hochladen', 'error');
    }
}

// Bilder laden
async function loadImages() {
    loadingIndicator.style.display = 'block';
    gallery.innerHTML = '';

    try {
        const response = await fetch('/api/images');
        const data = await response.json();

        loadingIndicator.style.display = 'none';

        if (response.ok && data.images && data.images.length > 0) {
            displayImages(data.images);
        } else if (response.ok && data.images && data.images.length === 0) {
            showEmptyGallery();
        } else {
            gallery.innerHTML = `<div class="gallery-empty">
                <div class="gallery-empty-icon">⚠️</div>
                <p>Fehler beim Laden der Bilder</p>
                <p style="font-size: 0.9em; margin-top: 10px;">${data.error || 'Unbekannter Fehler'}</p>
            </div>`;
        }

    } catch (error) {
        console.error('Fehler beim Laden:', error);
        loadingIndicator.style.display = 'none';
        gallery.innerHTML = `<div class="gallery-empty">
            <div class="gallery-empty-icon">⚠️</div>
            <p>Netzwerkfehler beim Laden der Bilder</p>
        </div>`;
    }
}

// Bilder anzeigen
function displayImages(images) {
    gallery.innerHTML = '';

    images.forEach(image => {
        const item = document.createElement('div');
        item.className = 'gallery-item';

        const sizeInKB = (image.size / 1024).toFixed(1);

        item.innerHTML = `
            <img src="${image.url}" alt="${image.name}" loading="lazy">
            <div class="gallery-item-overlay">
                <div class="gallery-item-info">
                    <div class="name" title="${image.name}">${image.name}</div>
                    <div class="size">${sizeInKB} KB</div>
                </div>
                <button class="btn btn-delete" onclick="deleteImage('${encodeURIComponent(image.name)}', event)">
                    🗑️
                </button>
            </div>
        `;

        gallery.appendChild(item);
    });
}

// Leere Galerie anzeigen
function showEmptyGallery() {
    gallery.innerHTML = `
        <div class="gallery-empty">
            <div class="gallery-empty-icon">📷</div>
            <p>Noch keine Bilder hochgeladen</p>
            <p style="font-size: 0.9em; margin-top: 10px; color: #999;">
                Laden Sie Ihr erstes Bild hoch!
            </p>
        </div>
    `;
}

// Bild löschen
async function deleteImage(blobName, event) {
    event.stopPropagation();

    if (!confirm('Möchten Sie dieses Bild wirklich löschen?')) {
        return;
    }

    try {
        const response = await fetch(`/api/images/${blobName}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (response.ok && result.success) {
            showStatus('✅ Bild erfolgreich gelöscht', 'success');
            loadImages();
        } else {
            showStatus(`❌ Fehler beim Löschen: ${result.error}`, 'error');
        }

    } catch (error) {
        console.error('Lösch-Fehler:', error);
        showStatus('❌ Netzwerkfehler beim Löschen', 'error');
    }
}

// Status-Nachricht anzeigen
function showStatus(message, type) {
    uploadStatus.textContent = message;
    uploadStatus.className = `status-message ${type}`;
    uploadStatus.style.display = 'block';

    // Nach 5 Sekunden ausblenden
    setTimeout(() => {
        uploadStatus.style.display = 'none';
    }, 5000);
}

// Beim Laden der Seite Bilder laden
document.addEventListener('DOMContentLoaded', () => {
    loadImages();
});
