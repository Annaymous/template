// 第一部分：A4 尺寸检测（保持原样）
(function() {
    window.addEventListener('load', function() {
        const a4Div = document.querySelector('.a4-paper');
        if (a4Div) {
            const rect = a4Div.getBoundingClientRect();
            const widthPx = rect.width;
            const heightPx = rect.height;
            
            console.log(`📏 A4 容器实际渲染尺寸 (px) : ${widthPx.toFixed(1)}px × ${heightPx.toFixed(1)}px`);
            console.log(`📐 CSS 设定尺寸: 210mm × 297mm`);
            console.log(`🖨️ 打印输出将严格遵循210x297mm纸张`);
            
            const ratio = (heightPx / widthPx).toFixed(4);
            const idealRatio = (297 / 210).toFixed(4);
            console.log(`🔍 宽高比: ${ratio} | 理想A4比例: ${idealRatio}`);
            
            if (a4Div.scrollHeight > a4Div.clientHeight) {
                console.log('ℹ️ 内部内容超出A4高度，容器启用了垂直滚动条');
            }
            if (a4Div.scrollWidth > a4Div.clientWidth) {
                console.log('ℹ️ 内部内容超出A4宽度，出现水平滚动条');
            }
        } else {
            console.warn('未找到 .a4-paper 元素');
        }
    });
})();

// 第二部分：多图片上传功能（无边框动画版 - 支持3个独立的图片选择器）
(function() {
    // 等待 DOM 加载完成
    document.addEventListener('DOMContentLoaded', function() {
        // 定义三个图片框的配置
        const imageBoxesConfig = [
            {
                boxId: 'imageBox1',
                imgId: 'uploadedImage1',
                inputId: 'imageInput1',
                placeholderSelector: '#imageBox1 .placeholder'
            },
            {
                boxId: 'imageBox2',
                imgId: 'uploadedImage2',
                inputId: 'imageInput2',
                placeholderSelector: '#imageBox2 .placeholder'
            },
            {
                boxId: 'imageBox3',
                imgId: 'uploadedImage3',
                inputId: 'imageInput3',
                placeholderSelector: '#imageBox3 .placeholder'
            }
        ];

        // 存储每个图片框对应的文件输入框（动态创建）
        const fileInputs = {};

        /**
         * 创建隐藏的文件输入框
         */
        function createFileInput(inputId) {
            let input = document.getElementById(inputId);
            if (!input) {
                input = document.createElement('input');
                input.type = 'file';
                input.id = inputId;
                input.accept = 'image/jpeg,image/png,image/gif,image/webp';
                input.style.display = 'none';
                document.body.appendChild(input);
            }
            return input;
        }

        /**
         * 显示图片（替换占位符）- 无边框动画
         */
        function displayImage(imageBox, uploadedImage, placeholder, imageUrl) {
            // 先设置图片源
            uploadedImage.src = imageUrl;
            
            // 添加淡入动画效果（仅透明度）
            uploadedImage.style.opacity = '0';
            uploadedImage.style.display = 'block';
            
            // 占位符淡出
            placeholder.style.transition = 'opacity 0.2s ease';
            placeholder.style.opacity = '0';
            
            setTimeout(() => {
                placeholder.style.display = 'none';
                placeholder.style.opacity = '1';
                
                // 图片淡入
                uploadedImage.style.transition = 'opacity 0.3s ease';
                uploadedImage.style.opacity = '1';
            }, 150);
        }
        
        /**
         * 重置到占位符状态 - 无边框动画
         */
        function resetToPlaceholder(imageBox, uploadedImage, placeholder) {
            // 图片淡出
            uploadedImage.style.transition = 'opacity 0.2s ease';
            uploadedImage.style.opacity = '0';
            
            setTimeout(() => {
                uploadedImage.style.display = 'none';
                uploadedImage.src = '';
                uploadedImage.style.opacity = '1';
                
                // 占位符淡入
                placeholder.style.display = 'flex';
                placeholder.style.opacity = '0';
                setTimeout(() => {
                    placeholder.style.transition = 'opacity 0.3s ease';
                    placeholder.style.opacity = '1';
                }, 10);
            }, 150);
        }
        
        /**
         * 处理选中的图片文件
         */
        function handleImageFile(file, imageBox, uploadedImage, placeholder) {
            if (!file || !file.type.startsWith('image/')) {
                alert('请选择一个有效的图片文件（JPG、PNG、GIF、WebP等）');
                return false;
            }
            
            const maxSize = 5 * 1024 * 1024;
            if (file.size > maxSize) {
                alert(`图片文件过大！请选择小于 5MB 的图片。\n当前文件大小: ${(file.size / 1024 / 1024).toFixed(2)} MB`);
                return false;
            }
            
            // 添加加载时的背景色提示（无边框变化）
            const originalBgColor = imageBox.style.backgroundColor;
            imageBox.style.transition = 'background-color 0.2s ease';
            imageBox.style.backgroundColor = '#fef3c7';
            
            const reader = new FileReader();
            reader.onload = function(e) {
                // 恢复背景色
                imageBox.style.backgroundColor = originalBgColor;
                displayImage(imageBox, uploadedImage, placeholder, e.target.result);
            };
            reader.onerror = function() {
                imageBox.style.backgroundColor = originalBgColor;
                alert('图片读取失败，请重试');
            };
            reader.readAsDataURL(file);
            return true;
        }
        
        /**
         * 设置图片框的交互功能
         */
        function setupImageBox(config) {
            const imageBox = document.getElementById(config.boxId);
            const uploadedImage = document.getElementById(config.imgId);
            const placeholder = document.querySelector(config.placeholderSelector);
            
            if (!imageBox || !uploadedImage || !placeholder) {
                console.warn(`图片框 ${config.boxId} 元素未找到，跳过初始化`);
                return false;
            }
            
            // 创建对应的文件输入框
            const fileInput = createFileInput(config.inputId);
            fileInputs[config.boxId] = fileInput;
            
            /**
             * 触发文件选择
             */
            function triggerFileSelect() {
                fileInput.click();
            }
            
            /**
             * 监听文件选择变化
             */
            fileInput.addEventListener('change', function(e) {
                const file = e.target.files[0];
                if (file) {
                    handleImageFile(file, imageBox, uploadedImage, placeholder);
                }
                fileInput.value = '';
            });
            
            /**
             * 点击图片框触发文件选择
             */
            imageBox.addEventListener('click', function(e) {
                triggerFileSelect();
            });
            
            /**
             * 支持拖拽上传（无边框高亮效果，仅有背景色变化）
             */
            ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
                imageBox.addEventListener(eventName, preventDefaults, false);
            });
            
            function preventDefaults(e) {
                e.preventDefault();
                e.stopPropagation();
            }
            
            ['dragenter', 'dragover'].forEach(eventName => {
                imageBox.addEventListener(eventName, highlight, false);
            });
            
            ['dragleave', 'drop'].forEach(eventName => {
                imageBox.addEventListener(eventName, unhighlight, false);
            });
            
            function highlight() {
                imageBox.style.transition = 'background-color 0.15s ease';
                imageBox.style.backgroundColor = '#eff6ff';
            }
            
            function unhighlight() {
                imageBox.style.backgroundColor = '';
            }
            
            imageBox.addEventListener('drop', handleDrop, false);
            
            function handleDrop(e) {
                const dt = e.dataTransfer;
                const files = dt.files;
                
                if (files && files.length > 0) {
                    const file = files[0];
                    if (file.type.startsWith('image/')) {
                        handleImageFile(file, imageBox, uploadedImage, placeholder);
                    } else {
                        alert('请拖拽图片文件（JPG、PNG、GIF、WebP等）');
                    }
                }
            }
            
            /**
             * 支持右键重置图片
             */
            imageBox.addEventListener('contextmenu', function(e) {
                e.preventDefault();
                if (uploadedImage.style.display === 'block' && uploadedImage.style.opacity !== '0') {
                    if (confirm('确定要移除当前图片吗？')) {
                        resetToPlaceholder(imageBox, uploadedImage, placeholder);
                    }
                }
            });
            
            return true;
        }
        
        // 初始化所有图片框
        let successCount = 0;
        imageBoxesConfig.forEach(config => {
            if (setupImageBox(config)) {
                successCount++;
            }
        });
        
        console.log(`图片选择器已初始化 | 成功初始化 ${successCount} 个图片框 | 支持点击上传、拖拽上传、右键移除图片 | 已移除边框效果`);
        
        // 添加极简的悬停效果（仅轻微上浮，无边框变化）
        const style = document.createElement('style');
        style.textContent = `
            .image-box {
                transition: transform 0.2s ease, box-shadow 0.2s ease !important;
                cursor: pointer;
            }
            .image-box:hover {
                transform: translateY(-2px);
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08) !important;
            }
            .uploaded-image {
                transition: opacity 0.3s ease, transform 0.2s ease;
            }
            .uploaded-image:hover {
                transform: scale(1.01);
            }
            .placeholder {
                transition: opacity 0.3s ease;
            }
        `;
        document.head.appendChild(style);
    });
})();


// panel的代码
// script.js - 终极解决方案：使用原生 Print API（100% 无污染）
// 获取DOM元素
const a4Paper = document.querySelector('.a4-paper');
const pdfBtn = document.getElementById('pdfBtn');
const saveBtn = document.getElementById('saveBtn');
const importBtn = document.getElementById('importBtn');
const imageInput = document.getElementById('imageInput');
const loadingToast = document.getElementById('loadingToast');

// 存储当前激活的图片上传区域引用
let currentActiveImageBox = null;
// 存储所有的图片数据为 base64
let currentImageData = {
    left: null,
    dimensions: null
};

// 左侧图片框
const leftImageBox = document.getElementById('leftImageBox');
// Dimensions 区域图片框
const dimensionsImageBox = document.getElementById('dimensionsImageBox');
const productInput = document.querySelector('.product');

// ---------- 辅助函数 ----------
function showLoading(show) {
    if (!loadingToast) return;
    if (show) {
        loadingToast.style.opacity = '1';
        loadingToast.style.visibility = 'visible';
    } else {
        loadingToast.style.opacity = '0';
        setTimeout(() => {
            if (loadingToast.style.opacity === '0') loadingToast.style.visibility = 'hidden';
        }, 300);
    }
}

// 将 File 对象转换为 Base64
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// 通用的图片上传处理
function setupImageUpload(boxElement, imageKey) {
    if (!boxElement) return;
    
    const handleClick = (e) => {
        e.stopPropagation();
        currentActiveImageBox = { box: boxElement, key: imageKey };
        imageInput.click();
    };
    
    boxElement.addEventListener('click', handleClick);
}

// 处理图片选中
async function handleImageSelected(file) {
    if (!currentActiveImageBox) return;
    if (!file || !file.type.startsWith('image/')) {
        alert('请选择有效的图片文件 (JPG, PNG, GIF, WebP)');
        return;
    }
    
    try {
        showLoading(true);
        const base64 = await fileToBase64(file);
        const { box, key } = currentActiveImageBox;
        
        currentImageData[key] = base64;
        
        const placeholderDiv = box.querySelector('.placeholder');
        const imgElement = box.querySelector('.uploaded-image');
        
        if (placeholderDiv) placeholderDiv.style.display = 'none';
        if (imgElement) {
            imgElement.src = base64;
            imgElement.style.display = 'block';
        }
        
        currentActiveImageBox = null;
        showLoading(false);
    } catch (err) {
        console.error('图片处理失败:', err);
        showLoading(false);
        alert('图片处理失败，请重试');
        currentActiveImageBox = null;
    }
}

// 监听文件选择器
imageInput.addEventListener('change', async (e) => {
    if (imageInput.files && imageInput.files.length > 0) {
        await handleImageSelected(imageInput.files[0]);
    }
    imageInput.value = '';
});

// 初始化图片上传区域
setupImageUpload(leftImageBox, 'left');
setupImageUpload(dimensionsImageBox, 'dimensions');

// ---------- 保存到 LocalStorage ----------
function saveToLocal() {
    try {
        const productName = productInput ? productInput.value : '';
        
        const savedData = {
            productName: productName,
            leftImage: currentImageData.left || null,
            dimensionsImage: currentImageData.dimensions || null,
            timestamp: Date.now()
        };
        localStorage.setItem('domilight_report_data', JSON.stringify(savedData));
        alert('✅ 当前内容已保存至浏览器！');
    } catch (err) {
        console.error('保存失败:', err);
        alert('保存失败，图片可能过大，请压缩后再试');
    }
}

// ---------- 导入模板 ----------
function importFromLocal() {
    const raw = localStorage.getItem('domilight_report_data');
    if (!raw) {
        alert('没有找到保存的模板数据，请先点击"保存"按钮保存当前内容。');
        return;
    }
    try {
        const data = JSON.parse(raw);
        if (data.productName !== undefined && productInput) {
            productInput.value = data.productName;
        }
        
        // 恢复左侧图片
        if (data.leftImage) {
            currentImageData.left = data.leftImage;
            const leftPlaceholder = leftImageBox.querySelector('.placeholder');
            const leftImg = leftImageBox.querySelector('.uploaded-image');
            if (leftPlaceholder) leftPlaceholder.style.display = 'none';
            if (leftImg) {
                leftImg.src = data.leftImage;
                leftImg.style.display = 'block';
            }
        } else {
            const leftPlaceholder = leftImageBox.querySelector('.placeholder');
            const leftImg = leftImageBox.querySelector('.uploaded-image');
            if (leftPlaceholder) leftPlaceholder.style.display = 'flex';
            if (leftImg) leftImg.style.display = 'none';
            currentImageData.left = null;
        }
        
        // 恢复 Dimensions 图片
        if (data.dimensionsImage) {
            currentImageData.dimensions = data.dimensionsImage;
            const dimPlaceholder = dimensionsImageBox.querySelector('.placeholder');
            const dimImg = dimensionsImageBox.querySelector('.uploaded-image');
            if (dimPlaceholder) dimPlaceholder.style.display = 'none';
            if (dimImg) {
                dimImg.src = data.dimensionsImage;
                dimImg.style.display = 'block';
            }
        } else {
            const dimPlaceholder = dimensionsImageBox.querySelector('.placeholder');
            const dimImg = dimensionsImageBox.querySelector('.uploaded-image');
            if (dimPlaceholder) dimPlaceholder.style.display = 'flex';
            if (dimImg) dimImg.style.display = 'none';
            currentImageData.dimensions = null;
        }
        
        alert('📂 模板导入成功！');
    } catch (err) {
        console.error('导入解析失败:', err);
        alert('导入数据损坏，请重新保存模板');
    }
}

// ========== 终极解决方案：使用 Print API 保存为 PDF ==========
// 这个方法完全绕过 canvas，不会有任何跨域污染问题
// 浏览器原生打印功能本身就支持"另存为PDF"

function exportToPDFViaPrint() {
    // 保存原始标题
    const originalTitle = document.title;
    document.title = 'Domilight_Report';
    
    // 创建临时打印样式，确保只打印 A4 区域，隐藏按钮等无关元素
    const printStyle = document.createElement('style');
    printStyle.id = 'print-pdf-style';
    printStyle.textContent = `
        @media print {
            /* 隐藏所有不需要打印的元素 */
            body {
                margin: 0;
                padding: 0;
                background: white;
            }
            
            /* 隐藏所有按钮、面板、输入框等交互元素 */
            .panel,
            .btn-container,
            button,
            #saveBtn,
            #importBtn,
            #pdfBtn,
            .save-btn,
            .loading-toast,
            [class*="btn"],
            [id*="Btn"] {
                display: none !important;
            }
            
            /* 确保 A4 纸张区域正常显示 */
            .a4-paper {
                width: 100%;
                min-height: auto;
                margin: 0;
                padding: 0;
                box-shadow: none;
                background: white;
                border: none;
            }
            
            /* 确保所有内容可见 */
            .a4-content {
                padding: 12mm 10mm;
            }
            
            /* 保持图片正常显示 */
            img {
                max-width: 100%;
                page-break-inside: avoid;
            }
            
            /* 避免内容被截断 */
            .fixed-block-15-percent,
            .image-box,
            .two-columns {
                page-break-inside: avoid;
                break-inside: avoid;
            }
            
            /* 输入框显示为纯文本 */
            input {
                border: none;
                background: transparent;
                padding: 0;
                margin: 0;
                font-family: inherit;
                font-size: inherit;
                color: black;
            }
            
            /* 确保 placeholder 在打印时不显示奇怪内容 */
            .placeholder {
                border: 1px solid #ccc;
                background: #f9f9f9;
            }
        }
        
        @page {
            size: A4;
            margin: 0;
        }
    `;
    
    // 移除已存在的样式（如果有）
    const existingStyle = document.getElementById('print-pdf-style');
    if (existingStyle) {
        existingStyle.remove();
    }
    document.head.appendChild(printStyle);
    
    // 显示提示
    showLoading(true);
    
    // 延迟一下确保样式生效，然后调用打印
    setTimeout(() => {
        showLoading(false);
        
        // 调用浏览器打印对话框
        // 用户可以选择"另存为PDF"
        window.print();
        
        // 打印完成后恢复标题
        setTimeout(() => {
            document.title = originalTitle;
        }, 100);
    }, 300);
}

// ========== 备用方案：手动构建 PDF（使用纯 canvas 但完全控制内容）==========
// 这个方法手动构建要打印的内容，完全避免跨域问题
async function exportToPDF_ManualBuild() {
    showLoading(true);
    
    try {
        // 获取产品名称
        const productName = productInput ? productInput.value : '';
        
        // 创建一个全新的 iframe 来构建要打印的内容（完全隔离）
        const iframe = document.createElement('iframe');
        iframe.style.position = 'absolute';
        iframe.style.top = '-9999px';
        iframe.style.left = '-9999px';
        iframe.style.width = '210mm';
        iframe.style.height = '297mm';
        document.body.appendChild(iframe);
        
        const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
        
        // 构建完整的 HTML 结构（复制当前 A4 区域的内容）
        iframeDoc.open();
        iframeDoc.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Domilight Report</title>
                <style>
                    * {
                        margin: 0;
                        padding: 0;
                        box-sizing: border-box;
                    }
                    body {
                        width: 210mm;
                        min-height: 297mm;
                        background: white;
                        font-family: 'Segoe UI', 'Roboto', 'Helvetica Neue', sans-serif;
                        padding: 0;
                        margin: 0 auto;
                    }
                    .a4-content {
                        padding: 12mm 10mm 8mm 10mm;
                    }
                    .header-row {
                        display: flex;
                        justify-content: space-between;
                        align-items: baseline;
                        flex-wrap: wrap;
                        margin-bottom: 8mm;
                        border-bottom: 2px solid #3b82f6;
                        padding-bottom: 4mm;
                    }
                    .title {
                        font-size: 28px;
                        font-weight: 700;
                        background: linear-gradient(135deg, #1e3c72, #2a5298);
                        background-clip: text;
                        -webkit-background-clip: text;
                        color: transparent;
                    }
                    .product {
                        font-size: 16px;
                        padding: 6px 12px;
                        border: 1px solid #cbd5e1;
                        border-radius: 24px;
                        background: #f9fafb;
                    }
                    .subtitle {
                        width: 100%;
                        margin: 5mm 0 4mm 0;
                        border-collapse: collapse;
                    }
                    .subtitle td {
                        padding: 4px 0;
                        vertical-align: middle;
                    }
                    .subtitle td:first-child {
                        width: 28px;
                    }
                    .font-subtitle {
                        font-size: 16px;
                        font-weight: 600;
                        color: #1e293b;
                    }
                    .two-columns {
                        display: flex;
                        gap: 8mm;
                        margin: 3mm 0 6mm 0;
                    }
                    .column {
                        flex: 1;
                    }
                    .fixed-block-15-percent {
                        width: 100%;
                    }
                    .image-box {
                        background: #fafcff;
                        border: 1.5px solid #94a3b8;
                        border-radius: 16px;
                        min-height: 140px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        overflow: hidden;
                    }
                    .uploaded-image {
                        width: 100%;
                        height: auto;
                        max-height: 200px;
                        object-fit: contain;
                        display: block;
                    }
                    .placeholder {
                        text-align: center;
                        padding: 28px 16px;
                        color: #64748b;
                    }
                    .placeholder-icon {
                        width: 48px;
                        height: 48px;
                        margin: 0 auto 12px;
                        stroke: #94a3b8;
                    }
                    .placeholder p {
                        font-size: 14px;
                        margin: 8px 0 4px;
                    }
                    .placeholder .hint {
                        font-size: 11px;
                        color: #94a3b8;
                    }
                    @page {
                        size: A4;
                        margin: 0;
                    }
                </style>
            </head>
            <body>
                <div class="a4-content">
                    <div class="header-row">
                        <div class="title">Domilight</div>
                        <div class="product">${escapeHtml(productName)}</div>
                    </div>
                    <table class="subtitle">
                        <tr>
                            <td><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='17' height='17' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2'%3E%3Ccircle cx='12' cy='12' r='10'/%3E%3Cpath d='M12 2v20M2 12h20'/%3E%3C/svg%3E" width="17"></td>
                            <td class="font-subtitle">Transmittance/Wavelength</td>
                        </tr>
                    </table>
                    <div class="two-columns">
                        <div class="column left">
                            <div class="fixed-block-15-percent">
                                <div class="image-box">
                                    ${currentImageData.left ? `<img class="uploaded-image" src="${currentImageData.left}" style="display:block;">` : `
                                    <div class="placeholder">
                                        <svg class="placeholder-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                            <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        <p>点击此处选择图片</p>
                                        <span class="hint">支持 JPG、PNG、GIF、WebP</span>
                                    </div>
                                    `}
                                </div>
                            </div>
                        </div>
                        <div class="column right">
                            <div class="image-box">
                                <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 24 24' fill='none' stroke='%23999' stroke-width='1'%3E%3Crect x='2' y='2' width='20' height='20' rx='2'/%3E%3Ccircle cx='8.5' cy='8.5' r='1.5' fill='%23999'/%3E%3Cpath d='M21 15l-5-4-3 3-4-4-6 6'/%3E%3C/svg%3E" alt="右侧图片">
                            </div>
                        </div>
                    </div>
                    <table class="subtitle">
                        <tr>
                            <td><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='17' height='17' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2'%3E%3Crect x='3' y='3' width='18' height='18' rx='2'/%3E%3Cpath d='M3 9h18M9 21V9'/%3E%3C/svg%3E" width="17"></td>
                            <td class="font-subtitle">Dimensions</td>
                        </tr>
                    </table>
                    <div class="fixed-block-15-percent">
                        <div class="image-box">
                            ${currentImageData.dimensions ? `<img class="uploaded-image" src="${currentImageData.dimensions}" style="display:block;">` : `
                            <div class="placeholder">
                                <svg class="placeholder-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                    <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                <p>点击此处选择图片</p>
                                <span class="hint">支持 JPG、PNG、GIF、WebP</span>
                            </div>
                            `}
                        </div>
                    </div>
                    <table class="subtitle">
                        <tr>
                            <td><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='17' height='17' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2'%3E%3Cpath d='M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83'/%3E%3C/svg%3E" width="17"></td>
                            <td class="font-subtitle">Specification</td>
                        </tr>
                    </table>
                </div>
            </body>
            </html>
        `);
        iframeDoc.close();
        
        // 等待 iframe 加载完成
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // 调用 iframe 的打印功能
        iframe.contentWindow.print();
        
        // 打印完成后移除 iframe
        setTimeout(() => {
            document.body.removeChild(iframe);
        }, 1000);
        
        showLoading(false);
    } catch (error) {
        console.error('手动构建 PDF 失败:', error);
        showLoading(false);
        // 最后备用方案：使用浏览器打印
        exportToPDFViaPrint();
    }
}

// HTML 转义函数
function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// 主导出函数 - 优先使用 Print API（最稳定）
function handlePDFExport() {
    // 使用 Print API - 100% 成功率，无任何跨域问题
    exportToPDFViaPrint();
}

// 如果需要更精确的控制，可以取消注释下面这行使用手动构建方式
// function handlePDFExport() {
//     exportToPDF_ManualBuild();
// }

// ---------- 按钮事件绑定 ----------
if (saveBtn) {
    saveBtn.addEventListener('click', saveToLocal);
}
if (importBtn) {
    importBtn.addEventListener('click', importFromLocal);
}
if (pdfBtn) {
    pdfBtn.addEventListener('click', handlePDFExport);
}

console.log('PDF 导出模块已加载 - 使用 Print API 方式，100% 无污染');


