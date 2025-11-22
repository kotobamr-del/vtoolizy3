// ============================================
// Download Features Extension
// New functions for folder selection and path copying
// ============================================

// Global variables (to be added to main app.js)
window.selectedFolderHandle = null;
window.lastDownloadedFilePath = '';

// Choose Save Folder Function
async function chooseSaveFolder() {
    try {
        // Check browser support for File System Access API
        if ('showDirectoryPicker' in window) {
            const folderHandle = await window.showDirectoryPicker({
                mode: 'readwrite'
            });

            window.selectedFolderHandle = folderHandle;

            // Update UI
            const selectedFolderElement = document.getElementById('selectedFolder');
            if (selectedFolderElement) {
                selectedFolderElement.textContent = `📁 المجلد المختار: ${folderHandle.name}`;
                selectedFolderElement.classList.add('folder-selected');
            }

            console.log('Folder selected:', folderHandle.name);
            console.log('Handle set to window.selectedFolderHandle');
            return folderHandle;
        } else {
            // Browser doesn't support the API
            alert('⚠️ متصفحك لا يدعم اختيار المجلد.\n\nيرجى استخدام Chrome, Edge, أو Opera للاستفادة من هذه الميزة.\n\nسيتم الحفظ في مجلد Downloads الافتراضي.');
            return null;
        }
    } catch (error) {
        // User cancelled or error occurred
        if (error.name !== 'AbortError') {
            console.error('Folder selection error:', error);
        }
        return null;
    }
}

// Copy File Path to Clipboard
function copyFilePath() {
    const filePath = window.lastDownloadedFilePath;

    if (!filePath) {
        alert('لا يوجد مسار للنسخ');
        return;
    }

    navigator.clipboard.writeText(filePath).then(() => {
        const copyBtn = document.getElementById('copyPathBtn');
        if (copyBtn) {
            const originalText = copyBtn.textContent;

            copyBtn.textContent = '✅ تم النسخ!';
            copyBtn.classList.add('copied');

            setTimeout(() => {
                copyBtn.textContent = originalText;
                copyBtn.classList.remove('copied');
            }, 2000);
        }
    }).catch(err => {
        console.error('Failed to copy:', err);
        alert('فشل نسخ المسار. يرجى نسخه يدوياً.');
    });
}

// Show Download Success with Path Info
function showDownloadSuccess(filePath) {
    const filePathElement = document.getElementById('filePath');
    const downloadSection = document.getElementById('downloadSection');

    if (filePathElement) {
        filePathElement.textContent = `المسار: ${filePath}`;
    }

    if (downloadSection) {
        downloadSection.classList.remove('hidden');
    }

    window.lastDownloadedFilePath = filePath;
}

// Enhanced Download Function
async function downloadProcessedVideoEnhanced() {
    const downloadBtn = document.getElementById('downloadBtn');
    const url = downloadBtn.dataset.url;
    const filename = downloadBtn.dataset.filename;

    if (!url || !filename) {
        alert('لا يوجد فيديو جاهز للتحميل');
        return;
    }

    try {
        // Check if a folder was selected
        if (window.selectedFolderHandle) {
            // Save to selected folder
            const blob = await fetch(url).then(r => r.blob());
            const fileHandle = await window.selectedFolderHandle.getFileHandle(filename, { create: true });
            const writable = await fileHandle.createWritable();
            await writable.write(blob);
            await writable.close();

            // Show success with path
            const folderPath = window.selectedFolderHandle.name;
            const fullPath = `${folderPath}\\${filename}`;
            showDownloadSuccess(fullPath);

            alert(`✅ تم الحفظ بنجاح!\n\n📁 المجلد: ${folderPath}\n📝 الملف: ${filename}`);
        } else {
            // Use default download to Downloads folder
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            a.style.display = 'none';
            document.body.appendChild(a);
            a.click();

            setTimeout(() => {
                document.body.removeChild(a);
            }, 200);

            // Show estimated default path
            // Note: Browsers do not allow accessing the real path for security reasons
            const defaultPath = `📂 تم الحفظ في مجلد التنزيلات الافتراضي (يعتمد على إعدادات المتصفح)`;
            showDownloadSuccess(defaultPath);

            setTimeout(() => {
                alert(`✅ تم بدء التحميل!\n\n📁 تحقق من مجلد التنزيلات\n📝 ${filename}`);
            }, 300);
        }
    } catch (error) {
        console.error('Download error:', error);
        alert('حدث خطأ أثناء التحميل: ' + error.message);
    }
}

// Initialize new event listeners
function initializeDownloadFeatures() {
    const chooseFolderBtn = document.getElementById('chooseFolderBtn');
    const copyPathBtn = document.getElementById('copyPathBtn');
    const downloadBtn = document.getElementById('downloadBtn');

    if (chooseFolderBtn) {
        chooseFolderBtn.addEventListener('click', chooseSaveFolder);
    }

    if (copyPathBtn) {
        copyPathBtn.addEventListener('click', copyFilePath);
    }

    // Replace the default downloadProcessedVideo with enhanced version
    if (downloadBtn) {
        // Remove old listener (if any) and add new one
        downloadBtn.removeEventListener('click', window.downloadProcessedVideo || function () { });
        downloadBtn.addEventListener('click', downloadProcessedVideoEnhanced);

        // Keep reference for removal if needed
        window.downloadProcessedVideo = downloadProcessedVideoEnhanced;
    }
}

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeDownloadFeatures);
} else {
    // DOM already loaded
    initializeDownloadFeatures();
}

console.log('✅ Download features loaded successfully');
