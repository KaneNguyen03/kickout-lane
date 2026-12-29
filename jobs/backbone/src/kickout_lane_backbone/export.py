import json
import sys
from pathlib import Path

import timm
import torch
from kickout_lane_backbone.__main__ import MODEL, SIDE

STAGES = (1, 2, 3)
OPSET = 18


def exported(weights: Path, output: Path) -> dict[str, object]:
    model = timm.create_model(
        MODEL,
        pretrained=True,
        features_only=True,
        out_indices=STAGES,
        pretrained_cfg_overlay={"file": str(weights)},
    )
    model.eval()
    example = torch.zeros(2, 3, SIDE, SIDE)
    with torch.inference_mode():
        shapes = [list(feature.shape[1:]) for feature in model(example)]
    names = [f"stage{stage}" for stage in STAGES]
    torch.onnx.export(
        model,
        (example,),
        str(output),
        input_names=["image"],
        output_names=names,
        dynamic_axes={"image": {0: "batch"}} | {name: {0: "batch"} for name in names},
        opset_version=OPSET,
        dynamo=False,
    )
    return {
        "model": MODEL,
        "input": [3, SIDE, SIDE],
        "outputs": dict(zip(names, shapes, strict=True)),
        "opset": OPSET,
        "torch": torch.__version__,
        "timm": timm.__version__,
    }


def main(arguments: list[str]) -> int:
    weights, output = Path(arguments[0]), Path(arguments[1])
    print(json.dumps(exported(weights, output)))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
