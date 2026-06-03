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

// 第二部分：图片上传功能（修正版）
(function() {
    // 等待 DOM 加载完成
    document.addEventListener('DOMContentLoaded', function() {
        // 获取 DOM 元素
        const imageBox = document.getElementById('imageBox');
        const imageInput = document.getElementById('imageInput');
        const uploadedImage = document.getElementById('uploadedImage');
        const placeholder = document.getElementById('placeholder');
        
        // 如果元素不存在，提前退出（避免报错）
        if (!imageBox || !imageInput || !uploadedImage || !placeholder) {
            console.warn('图片上传元素未找到，请检查 HTML 中的 id 是否正确');
            return;
        }
        
        /**
         * 显示图片（替换占位符）
         */
        function displayImage(imageUrl) {
            uploadedImage.src = imageUrl;
            uploadedImage.style.display = 'block';
            placeholder.style.display = 'none';
            imageBox.style.border = '2px solid #3b82f6';
        }
        
        /**
         * 重置到占位符状态
         */
        function resetToPlaceholder() {
            uploadedImage.style.display = 'none';
            placeholder.style.display = 'flex';
            uploadedImage.src = '';
            imageBox.style.border = '2px dashed #cbd5e1';
        }
        
        /**
         * 处理选中的图片文件
         */
        function handleImageFile(file) {
            if (!file || !file.type.startsWith('image/')) {
                alert('请选择一个有效的图片文件（JPG、PNG、GIF、WebP等）');
                return false;
            }
            
            const maxSize = 5 * 1024 * 1024;
            if (file.size > maxSize) {
                alert(`图片文件过大！请选择小于 5MB 的图片。\n当前文件大小: ${(file.size / 1024 / 1024).toFixed(2)} MB`);
                return false;
            }
            
            const reader = new FileReader();
            reader.onload = function(e) {
                displayImage(e.target.result);
            };
            reader.onerror = function() {
                alert('图片读取失败，请重试');
            };
            reader.readAsDataURL(file);
            return true;
        }
        
        /**
         * 点击图片框触发文件选择
         */
        function triggerFileSelect() {
            imageInput.click();
        }
        
        /**
         * 监听文件选择变化
         */
        function setupFileInputListener() {
            imageInput.addEventListener('change', function(e) {
                const file = e.target.files[0];
                if (file) {
                    handleImageFile(file);
                }
                imageInput.value = '';
            });
        }
        
        /**
         * 支持拖拽上传
         */
        function setupDragAndDrop() {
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
                imageBox.style.backgroundColor = '#f8fafc';
                imageBox.style.border = '2px solid #3b82f6';
            }
            
            function unhighlight() {
                imageBox.style.backgroundColor = '';
                if (uploadedImage.style.display === 'block') {
                    imageBox.style.border = '2px solid #3b82f6';
                } else {
                    imageBox.style.border = '2px dashed #cbd5e1';
                }
            }
            
            imageBox.addEventListener('drop', handleDrop, false);
            
            function handleDrop(e) {
                const dt = e.dataTransfer;
                const files = dt.files;
                
                if (files && files.length > 0) {
                    const file = files[0];
                    if (file.type.startsWith('image/')) {
                        handleImageFile(file);
                    } else {
                        alert('请拖拽图片文件（JPG、PNG、GIF、WebP等）');
                    }
                }
            }
        }
        
        /**
         * 支持右键重置图片
         */
        function setupContextMenuReset() {
            imageBox.addEventListener('contextmenu', function(e) {
                e.preventDefault();
                if (uploadedImage.style.display === 'block') {
                    if (confirm('确定要移除当前图片吗？')) {
                        resetToPlaceholder();
                    }
                }
            });
        }
        
        /**
         * 初始化
         */
        function init() {
            imageBox.addEventListener('click', triggerFileSelect);
            setupFileInputListener();
            setupDragAndDrop();
            setupContextMenuReset();
            console.log('图片选择器已初始化 | 支持点击上传和拖拽上传 | 右键点击可移除图片');
        }
        
        // 开始初始化
        init();
    });
})();