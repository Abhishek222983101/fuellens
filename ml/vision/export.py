"""Export the trained MobileNetV2 regressor to ONNX and check it against PyTorch. Run: ml/.venv/bin/python ml/vision/export.py"""
import pathlib, numpy as np, torch, torch.nn as nn, torchvision, onnxruntime as ort
ROOT = pathlib.Path(__file__).resolve().parents[2]
m = torchvision.models.mobilenet_v2(weights=None); m.classifier = nn.Sequential(nn.Dropout(.2), nn.Linear(1280, 1))
m.load_state_dict(torch.load(ROOT / "ml/out/vision/mobilenetv2.pt", map_location="cpu")); m.eval()
out = ROOT / "apps/web/public/models/vision-v1.onnx"; out.parent.mkdir(parents=True, exist_ok=True)
x = torch.randn(1, 3, 224, 224); torch.onnx.export(m, x, str(out), input_names=["input"], output_names=["moisture01"], opset_version=17, dynamo=False)
s = ort.InferenceSession(str(out)); a = s.run(None, {"input": x.numpy()})[0].ravel()[0]; b = m(x).item()
print("onnx MB", round(out.stat().st_size / 1e6, 1), "torch", round(b, 5), "onnx", round(float(a), 5), "diff", abs(a - b)); assert abs(a - b) < 1e-4
