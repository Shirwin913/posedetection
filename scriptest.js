const video = document.getElementById("webcam");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

// 創建加載提示容器
const loadingElement = document.createElement("div");
loadingElement.id = "loading";
loadingElement.style.position = "fixed";
loadingElement.style.top = "0";
loadingElement.style.left = "0";
loadingElement.style.width = "100%";
loadingElement.style.height = "100%";
loadingElement.style.backgroundColor = "rgba(0, 0, 0, 0.5)";
loadingElement.style.display = "flex";
loadingElement.style.justifyContent = "center";
loadingElement.style.alignItems = "center";
loadingElement.style.flexDirection = "column";
loadingElement.style.zIndex = "1000";

// 創建旋轉圖標
const spinner = document.createElement("div");
spinner.className = "spinner";
spinner.style.width = "50px";
spinner.style.height = "50px";
spinner.style.border = "5px solid #f3f3f3";
spinner.style.borderTop = "5px solid #3498db";
spinner.style.borderRadius = "50%";
spinner.style.animation = "spin 1s linear infinite";

// 創建加載文字
const loadingText = document.createElement("div");
loadingText.textContent = "正在加載模型，請稍候...";
loadingText.style.color = "white";
loadingText.style.marginTop = "10px";
loadingText.style.fontSize = "20px";
loadingText.style.fontWeight = "bold";

// 添加旋轉動畫
const style = document.createElement("style");
style.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

// 將元素添加到 DOM
document.head.appendChild(style);
loadingElement.appendChild(spinner);
loadingElement.appendChild(loadingText);
document.body.appendChild(loadingElement);

async function setupCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error(
      "Browser API navigator.mediaDevices.getUserMedia not available"
    );
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: { facingMode: "user" },
  });
  video.srcObject = stream;
  return new Promise((resolve) => {
    video.onloadedmetadata = () => {
      resolve(video);
    };
  });
}

async function detect() {
  // 顯示加載提示
  loadingElement.style.display = "flex";

  const model = await bodyPix.load({
    architecture: "ResNet50",
    outputStride: 32,
    quantBytes: 4,
    inputResolution: { width: 257, height: 200 },
  });
  console.log("Model loaded.");

  // 隱藏加載提示
  loadingElement.style.display = "none";

  await setupCamera();

  video.addEventListener("loadeddata", async () => {
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    setInterval(async () => {
      ctx.drawImage(video, 0, 0);
      const segmentation = await model.segmentPerson(video, {
        flipHorizontal: false,
        internalResolution: "medium",
        segmentationThreshold: 0.7,
      });

      const coloredPartImage = bodyPix.toColoredPartMask(segmentation);
      const opacity = 0.7;
      const flipHorizontal = false;
      const maskBlurAmount = 0;
      bodyPix.drawMask(
        canvas,
        video,
        coloredPartImage,
        opacity,
        maskBlurAmount,
        flipHorizontal
      );
    }, 100);
  });
}

detect();