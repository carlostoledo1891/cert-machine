import json
P = "corpus/weight-edits/packets/"
NAMES = [
 ("R0 dt1/2", "11b6c22f0523054d4aa7a4ca0b14a4acfab909e275f81339729edba01f07b075"),
 ("a2 dt1/4", "172bd9598c607b8a7eb87e1ab70d7c3ba8063afddf7aefb109328220ff15d32a"),
 ("c1 dt3/4", "20c69bac49f0d3e99a90f954bd2ef95e922b7a43e291102024ec8187f88983eb"),
 ("a1 dt1/2+fn19/20", "6767da2bfa8b98a837d8dd4b13a6a106da42a4a4bd9aa9308225bfbf97abd71f"),
 ("c3 dt1/2+fn21/20", "7f2724d07a15c2909fa749723ac9c260ab6a0e1e1e747b60c964544b295c782d"),
 ("c2 alog1/2", "c55e540798f5b9dea9425ede1565d75e0e0de241e3ee46bdf426a93f06b8c74a"),
]
def load(h):
    return json.load(open(P + h + ".json"))
def load_all():
    return [(n, load(h)) for n, h in NAMES]
