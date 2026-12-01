import sys, time, torch, torchaudio
from pathlib import Path
from resemble_enhance.enhancer.inference import enhance
torch.set_num_threads(4)
inp, out, lambd, tau, nfe = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), int(sys.argv[5])
run_dir = Path(sys.argv[6])
dwav, sr = torchaudio.load(inp)
dwav = dwav.mean(0)
t = time.time()
wav, new_sr = enhance(dwav, sr, "cpu", nfe=nfe, solver="midpoint", lambd=lambd, tau=tau, run_dir=run_dir)
torchaudio.save(out, wav[None].cpu(), new_sr)
print("ok", new_sr, round(time.time() - t, 1), "s")
