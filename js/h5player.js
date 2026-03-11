/**
※ 弹出层

※ checkFile函数预留三种格式处理，视频 / 图片 / 音频。

※ 最好还是改用其他视频扩展库或组件实现起来更方便，这只是抛砖引玉与学习作用。

**/

const popupBtn = document.createElement('button');
popupBtn.id = 'popupBtn';
popupBtn.textContent = '选择文件';
document.body.appendChild(popupBtn);

const overlay = document.createElement('div');
overlay.className = 'overlay';
document.body.appendChild(overlay);

let currentPopup = null;

function createPopup() {
	if (currentPopup) closePopup();
	const popup = document.createElement('div');
	popup.className = 'popup-layer';
	popup.innerHTML = `
    <h4 class="selectfile_title">选择文件</h4>
    <div class="upload-area" id="uploadzone">
		<div class="upfile">
        <p>将文件拖拽到此处或</p>
        <label for="file-input" class="upload-button">点击选择文件</label>
        <input type="file" id="file-input">
		</div>
        <div class="showError"></div>
    </div>
    <button class="close-btn">×</button>
  `;

	document.body.appendChild(popup);
	currentPopup = popup;

	setTimeout(() => {
		popup.classList.add('active');
		overlay.classList.add('active');
	}, 10);

	popup.querySelector('.close-btn').addEventListener('click', closePopup);
	overlay.addEventListener('click', closePopup);
}

function closePopup() {
	if (currentPopup) {
		currentPopup.classList.remove('active');
		overlay.classList.remove('active');
		currentPopup.addEventListener('transitionend', () => {
			currentPopup.remove();
			currentPopup = null;
		}, { once: true });
	}
}

popupBtn.addEventListener('click', function (event) {
	createPopup();
	const uploadZone = document.querySelector('#uploadzone');
	const fileInput = document.querySelector('#file-input');
	const showError = document.querySelector('.showError');

	fileInput.addEventListener('change', handleFileSelect);

	uploadZone.addEventListener('dragover', (e) => {
		e.preventDefault();
		uploadZone.classList.add('highlight');
	});

	uploadZone.addEventListener('dragleave', (e) => {
		e.preventDefault();
		uploadZone.classList.remove('highlight');
	});

	uploadZone.addEventListener('drop', (e) => {
		e.preventDefault();
		uploadZone.classList.remove('highlight');
		const files = e.dataTransfer.files;
		handleFiles(files);
	});
});
function checkFile(file) {
	if (!file.type) {
		return {
			valid: false,
			type: 'unknown'
		};
	}

	const [mainType] = file.type.split('/');
	const normalizedType = mainType.toLowerCase();
	const isValidType = ['video', 'image', 'audio'].includes(normalizedType);
	return {
		valid: isValidType ? normalizedType : false,
		type: normalizedType
	}
}

function handleFileSelect(e) {
	const files = e.target.files;
	handleFiles(files);
}

function handleFiles(files) {

	const vplayer = document.getElementById('vplayer');
	const loadfile = files[0];
	const matchType = checkFile(loadfile).valid;
	switch (matchType) {
		case 'video':
			const reader = new FileReader();
			reader.onload = function (e) {
				const url = URL.createObjectURL(loadfile);
				vplayer.src = url;
			};
			reader.readAsDataURL(loadfile);

			const gvideo = document.querySelector('.videobox video');

			gvideo.addEventListener('play', function () {
				const getVideoBoxWidth = document.querySelector('.videobox').clientWidth;
				const getVideoWidth = document.querySelector('#vplayer').videoWidth;
				if (getVideoWidth < getVideoBoxWidth) {
					document.querySelector('.videobox img').style.display = '';
					gvideo.style.cssText += 'mix-blend-mode: normal;';
				} else {
					document.querySelector('.videobox img').style.display = 'none';
				}
			});
			overlay.click();
			break;
		case 'image':
			break;
		case 'audio':
			break;
		default:
			const fileInfo = document.createElement('div');
			fileInfo.innerHTML = '<p style="background-color:red;color:white;display:inline-block;padding:10px;border-radius:5px;">不支持该类型文件</p>';
			showError.appendChild(fileInfo);
			setTimeout(() => showError.removeChild(fileInfo), 3000);
	}
}
