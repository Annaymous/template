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