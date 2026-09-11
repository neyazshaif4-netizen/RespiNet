from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import tensorflow as tf
import numpy as np
from PIL import Image
import io
import cv2
import base64

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

model = tf.keras.models.load_model('../model/respinet_model.keras')
class_names = ['COVID', 'Lung_Opacity', 'Normal', 'Viral_Pneumonia']

last_conv_layer_name = None
for layer in model.layers:
    if 'conv2d' in layer.name:
        last_conv_layer_name = layer.name

inputs = tf.keras.Input(shape=(224, 224, 3))
x = inputs
conv_layer_output = None
for layer in model.layers:
    x = layer(x)
    if layer.name == last_conv_layer_name:
        conv_layer_output = x
grad_model = tf.keras.models.Model(inputs=inputs, outputs=[conv_layer_output, x])


def generate_gradcam(img_array):
    with tf.GradientTape() as tape:
        conv_outputs, predictions = grad_model(img_array)
        predicted_class = tf.argmax(predictions[0])
        loss = predictions[:, predicted_class]

    grads = tape.gradient(loss, conv_outputs)
    pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))

    conv_outputs = conv_outputs[0]
    heatmap = conv_outputs @ pooled_grads[..., tf.newaxis]
    heatmap = tf.squeeze(heatmap)
    heatmap = tf.maximum(heatmap, 0) / tf.math.reduce_max(heatmap)

    return heatmap.numpy(), predicted_class.numpy(), predictions.numpy()[0]


@app.get("/")
def home():
    return {"message": "RespiNet API is running"}


@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    contents = await file.read()
    img = Image.open(io.BytesIO(contents)).convert("RGB")
    img = img.resize((224, 224))
    img_array = np.array(img)
    img_array_expanded = np.expand_dims(img_array, axis=0)

    heatmap, predicted_class, probabilities = generate_gradcam(img_array_expanded)

    heatmap_resized = cv2.resize(heatmap, (224, 224))
    heatmap_colored = cv2.applyColorMap(np.uint8(255 * heatmap_resized), cv2.COLORMAP_JET)
    heatmap_colored = cv2.cvtColor(heatmap_colored, cv2.COLOR_BGR2RGB)

    superimposed = cv2.addWeighted(img_array.astype('uint8'), 0.6, heatmap_colored, 0.4, 0)

    _, buffer = cv2.imencode('.png', cv2.cvtColor(superimposed, cv2.COLOR_RGB2BGR))
    heatmap_base64 = base64.b64encode(buffer).decode('utf-8')

    result = {
        "predicted_class": class_names[predicted_class],
        "confidence": float(probabilities[predicted_class]),
        "all_probabilities": {
            class_names[i]: float(probabilities[i]) for i in range(len(class_names))
        },
        "heatmap_image": heatmap_base64
    }

    return result