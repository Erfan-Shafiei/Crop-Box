const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('imageFileUpload');
const mainUploader = document.getElementById('mainUploader');
const modal = document.getElementById('cropModal');
const modalContent = document.getElementById('modalContent');
const modalImage = document.getElementById('modalImage');
const cropBox = document.getElementById('cropBox');
const resizeHandle = document.getElementById('resizeHandle');
const confirmBtn = document.getElementById('confirmCrop');
const cancelBtn = document.getElementById('cancelCrop');
const preview = document.getElementById('previewImage');
const cropSize = document.getElementById('cropSize');

let isDragging = false, isResizing = false, offsetX = 0, offsetY = 0;
let loadedImage = new Image();
let lastCrop = null;

function updateCropSize() { cropSize.innerText = Math.round(cropBox.offsetWidth) + '×' + Math.round(cropBox.offsetHeight); }

function handleFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
        loadedImage.src = reader.result;
        modalImage.src = reader.result;
        modal.style.display = 'block';
        setTimeout(() => {
            const imgRect = modalImage.getBoundingClientRect();
            const boxSize = Math.min(imgRect.width, imgRect.height) / 2;
            cropBox.style.width = cropBox.style.height = boxSize + 'px';
            cropBox.style.left = (imgRect.width - boxSize) / 2 + 'px';
            cropBox.style.top = (imgRect.height - boxSize) / 2 + 'px';
            updateCropSize();
            lastCrop = null;
        }, 50);
    };
    reader.readAsDataURL(file);
}

dropzone.addEventListener('click', () => fileInput.click());
dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('dragover'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
dropzone.addEventListener('drop', e => { e.preventDefault(); dropzone.classList.remove('dragover'); if (e.dataTransfer.files.length > 0) handleFile(e.dataTransfer.files[0]); });
fileInput.addEventListener('change', e => { if (e.target.files.length > 0) handleFile(e.target.files[0]); });

cropBox.addEventListener('mousedown', e => { if (e.target === cropBox) { isDragging = true; const rect = cropBox.getBoundingClientRect(); offsetX = e.clientX - rect.left; offsetY = e.clientY - rect.top; } });
resizeHandle.addEventListener('mousedown', e => { e.stopPropagation(); isResizing = true; });

document.addEventListener('mousemove', e => {
    const rect = modalImage.getBoundingClientRect();
    if (isDragging) {
        let left = e.clientX - rect.left - offsetX;
        let top = e.clientY - rect.top - offsetY;
        left = Math.max(0, Math.min(left, rect.width - cropBox.offsetWidth));
        top = Math.max(0, Math.min(top, rect.height - cropBox.offsetHeight));
        cropBox.style.left = left + 'px';
        cropBox.style.top = top + 'px';
    }
    if (isResizing) {
        const boxRect = cropBox.getBoundingClientRect();
        let size = Math.max(e.clientX - boxRect.left, e.clientY - boxRect.top);
        size = Math.max(50, Math.min(size, Math.min(rect.width - (boxRect.left - rect.left), rect.height - (boxRect.top - rect.top))));
        cropBox.style.width = cropBox.style.height = size + 'px';
    }
    updateCropSize();
});

document.addEventListener('mouseup', () => { isDragging = false; isResizing = false; });

function dataURLtoFile(dataurl, filename) {
    const arr = dataurl.split(',');
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) { u8arr[n] = bstr.charCodeAt(n); }
    return new File([u8arr], filename, { type: mime });
}

confirmBtn.addEventListener('click', () => {
    const imgRect = modalImage.getBoundingClientRect();
    const cropRect = cropBox.getBoundingClientRect();
    const scaleX = loadedImage.naturalWidth / imgRect.width;
    const scaleY = loadedImage.naturalHeight / imgRect.height;
    const x = (cropRect.left - imgRect.left) * scaleX;
    const y = (cropRect.top - imgRect.top) * scaleY;
    const size = cropRect.width * scaleX;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    canvas.getContext('2d').drawImage(loadedImage, x, y, size, size, 0, 0, size, size);

    lastCrop = canvas.toDataURL('image/png');

    const file = dataURLtoFile(lastCrop, 'cropped.png');
    const dt = new DataTransfer();
    dt.items.add(file);
    mainUploader.files = dt.files;

    preview.src = lastCrop;
    preview.style.display = 'block';
    closeModal();
});

cancelBtn.addEventListener('click', closeModal);

function closeModal() {
    modal.style.animation = 'fadeOut 0.4s forwards';
    modalContent.style.animation = 'zoomOut 0.4s forwards';
    setTimeout(() => { modal.style.display = 'none'; modal.style.animation = 'fadeIn 0.4s forwards'; modalContent.style.animation = 'zoomIn 0.4s forwards'; }, 400);
}
