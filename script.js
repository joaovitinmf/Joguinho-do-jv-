import {
    FaceDetector,
    FilesetResolver
} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest";

const camera = document.getElementById("camera");
const mensagem = document.getElementById("mensagem");
const botaoCamera = document.getElementById("botaoCamera");

let detector;
let cameraLigada = false;

// Carregar detector
async function carregarDetector() {
    try {
        mensagem.innerHTML = "Carregando detector...";

        const vision = await FilesetResolver.forVisionTasks(
            "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );

        detector = await FaceDetector.createFromOptions(
            vision,
            {
                baseOptions: {
                    modelAssetPath:
                        "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite"
                },
                runningMode: "VIDEO"
            }
        );

        mensagem.innerHTML = "Detector carregado. Clique em Abrir Câmera.";

    } catch (erro) {
        console.log(erro);
        mensagem.innerHTML = "Erro ao carregar o detector.";
    }
}

// Abrir câmera
async function abrirCamera() {

    try {

        mensagem.innerHTML = "Solicitando acesso à câmera...";

        const stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false
        });

        camera.srcObject = stream;

        cameraLigada = true;

        await camera.play();

        mensagem.innerHTML = "Câmera ligada!";

        detectarRosto();

    } catch (erro) {

        console.log("Erro da câmera:", erro);

        if (erro.name === "NotAllowedError") {
            mensagem.innerHTML =
                "Permissão da câmera foi bloqueada.";
        } 
        else if (erro.name === "NotFoundError") {
            mensagem.innerHTML =
                "Nenhuma câmera foi encontrada.";
        } 
        else {
            mensagem.innerHTML =
                "Não foi possível abrir a câmera.";
        }
    }
}

// Detectar rosto
function detectarRosto() {

    if (!cameraLigada || !detector) {
        return;
    }

    if (camera.readyState >= 2) {

        const resultado = detector.detectForVideo(
            camera,
            performance.now()
        );

        if (resultado.detections.length > 0) {
            mensagem.innerHTML = "Rosto identificado!";
        } else {
            mensagem.innerHTML = "Nenhum rosto identificado.";
        }
    }

    requestAnimationFrame(detectarRosto);
}

// Botão
botaoCamera.addEventListener("click", abrirCamera);

// Iniciar detector
carregarDetector();