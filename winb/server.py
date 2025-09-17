#!/usr/bin/env python3
"""
rvc_client_gui.py

Gradio GUI for interacting with an RVC-WebUI instance via gradio_client.

Requirements (use your pinned versions):
    gradio==3.50.2
    gradio-client==0.6.1
    requests==2.28.1
    websockets==11.0.3

Run:
    source venv/bin/activate
    python3 rvc_client_gui.py
"""
import os
import tempfile
import traceback
import base64
from typing import List, Optional, Any

import gradio as gr
import requests
from gradio_client import Client

# -------------------------
# Configuration: change this if your RVC WebUI is elsewhere
SERVER_URL = "http://0.0.0.0:7865/"
# -------------------------

client = Client(SERVER_URL)


# -------------------------
# Helpers
# -------------------------
def resolve_file_path(file_obj: Any) -> Optional[str]:
    """
    Robust resolution for Gradio File return values including:
      - string paths
      - list-wrapped file entries
      - dict variants with keys like tmp_path, name, path
      - tempfile._TemporaryFileWrapper and other file-like objects
      - raw bytes/base64 content (written to a temp file)

    Returns an absolute filesystem path (str) or None.
    """
    import io

    if not file_obj:
        return None

    # If list/tuple (sometimes gradio returns [file_dict])
    if isinstance(file_obj, (list, tuple)) and len(file_obj) > 0:
        for candidate in file_obj:
            p = resolve_file_path(candidate)
            if p:
                return p
        return None

    # If plain string path
    if isinstance(file_obj, str):
        if os.path.exists(file_obj):
            return os.path.abspath(file_obj)
        alt = os.path.join(os.getcwd(), file_obj)
        if os.path.exists(alt):
            return os.path.abspath(alt)
        return None

    # If mapping/dict-like
    if isinstance(file_obj, dict):
        path_keys = ["tmp_path", "tempfile", "tmpfile", "path", "filepath", "file_path", "upload_path"]
        for k in path_keys:
            v = file_obj.get(k)
            if isinstance(v, str) and v and os.path.exists(v):
                return os.path.abspath(v)

        for k in ("name", "orig_name", "file"):
            v = file_obj.get(k)
            if isinstance(v, str) and v and os.path.exists(v):
                return os.path.abspath(v)

        name = file_obj.get("name") or file_obj.get("orig_name")
        if isinstance(name, str) and name:
            candidate = os.path.join(os.getcwd(), name)
            if os.path.exists(candidate):
                return os.path.abspath(candidate)
            candidate2 = os.path.join(tempfile.gettempdir(), name)
            if os.path.exists(candidate2):
                return os.path.abspath(candidate2)

        # file-like stored under 'file'
        fobj = file_obj.get("file")
        if fobj is not None:
            path = getattr(fobj, "name", None)
            if isinstance(path, str) and path and os.path.exists(path):
                return os.path.abspath(path)
            # read and write bytes if needed
            try:
                fobj.seek(0)
            except Exception:
                pass
            try:
                data = fobj.read()
            except Exception:
                data = None
            if data:
                suffix = os.path.splitext(name or "")[1] or ".wav"
                tmpf = tempfile.NamedTemporaryFile(delete=False, suffix=suffix)
                if isinstance(data, str):
                    tmpf.write(data.encode("utf-8"))
                else:
                    tmpf.write(data)
                tmpf.close()
                return tmpf.name

        # raw byte fields or base64
        for data_key in ("data", "content", "bytes", "blob"):
            if data_key in file_obj and file_obj[data_key]:
                data = file_obj[data_key]
                if isinstance(data, (bytes, bytearray)):
                    suffix = os.path.splitext(name or "")[1] or ".wav"
                    tmpf = tempfile.NamedTemporaryFile(delete=False, suffix=suffix)
                    tmpf.write(data)
                    tmpf.close()
                    return tmpf.name
                if isinstance(data, str):
                    try:
                        decoded = base64.b64decode(data)
                        suffix = os.path.splitext(name or "")[1] or ".wav"
                        tmpf = tempfile.NamedTemporaryFile(delete=False, suffix=suffix)
                        tmpf.write(decoded)
                        tmpf.close()
                        return tmpf.name
                    except Exception:
                        pass

    # If it's a file-like object (TemporaryFileWrapper, io.BufferedReader, etc.)
    path = getattr(file_obj, "name", None)
    if isinstance(path, str) and path and os.path.exists(path):
        return os.path.abspath(path)

    # If it's an open file-like without a usable .name, read and write to tmp
    try:
        if hasattr(file_obj, "read") and not isinstance(file_obj, (str, bytes, bytearray)):
            try:
                file_obj.seek(0)
            except Exception:
                pass
            try:
                data = file_obj.read()
            except Exception:
                data = None
            if data:
                suffix = ".wav"
                tmpf = tempfile.NamedTemporaryFile(delete=False, suffix=suffix)
                if isinstance(data, str):
                    tmpf.write(data.encode("utf-8"))
                else:
                    tmpf.write(data)
                tmpf.close()
                return tmpf.name
    except Exception:
        pass

    return None


def pretty_raw(obj: Any) -> str:
    try:
        return repr(obj)
    except Exception:
        return str(type(obj))


# -------------------------
# Refresh / parsing
# -------------------------
def refresh_models_and_indices():
    """
    Robust parser for /infer_refresh and /infer_refresh_batch.
    Returns dict: {success:bool, models:list[str], indices:list[str], raw_debug:str}
    """
    raw_debug_entries = []
    models = []
    indices = []

    endpoints = ["/infer_refresh", "/infer_refresh_batch"]
    for ep in endpoints:
        try:
            res = client.predict(api_name=ep)
            raw_debug_entries.append(f"{ep} -> {pretty_raw(res)} (type={type(res)})")

            seq = res if isinstance(res, (list, tuple)) else [res]

            for entry in seq:
                if isinstance(entry, dict) and "choices" in entry:
                    for c in entry["choices"]:
                        # c might be ['Arnab.pth','Arnab.pth'] OR nested like [['a','a']]
                        if isinstance(c, list):
                            if len(c) and all(isinstance(x, list) for x in c):
                                for sub in c:
                                    if isinstance(sub, list) and sub:
                                        val = sub[0]
                                        if isinstance(val, str):
                                            if val.endswith(".pth") or ".pth" in val:
                                                models.append(val)
                                            elif ".index" in val or "assets/indices" in val or "logs/" in val:
                                                indices.append(val)
                                            else:
                                                if len(val) < 120:
                                                    models.append(val)
                            else:
                                val = c[0] if c else None
                                if isinstance(val, str):
                                    if val.endswith(".pth") or ".pth" in val:
                                        models.append(val)
                                    elif ".index" in val or "assets/indices" in val or "logs/" in val:
                                        indices.append(val)
                                    else:
                                        if len(val) < 120:
                                            models.append(val)
                elif isinstance(entry, str):
                    parts = [p.strip() for p in entry.split(",") if p.strip()]
                    for part in parts:
                        if part.endswith(".pth") or ".pth" in part:
                            models.append(part)
                        elif ".index" in part or "assets/indices" in part or "logs/" in part:
                            indices.append(part)
                        else:
                            if len(part) < 120:
                                models.append(part)
                elif isinstance(entry, (list, tuple)):
                    for part in entry:
                        if isinstance(part, str):
                            if part.endswith(".pth") or ".pth" in part:
                                models.append(part)
                            elif ".index" in part or "assets/indices" in part or "logs/" in part:
                                indices.append(part)
                            else:
                                if len(part) < 120:
                                    models.append(part)
        except Exception as e:
            raw_debug_entries.append(f"{ep} -> EXCEPTION: {repr(e)}\n{traceback.format_exc()}")

    # Deduplicate preserving order
    def uniq(seq: List[str]) -> List[str]:
        seen = set()
        out = []
        for s in seq:
            if s not in seen:
                seen.add(s)
                out.append(s)
        return out

    models = uniq(models)
    indices = uniq(indices)
    success = bool(models or indices)
    return {
        "success": success,
        "models": models,
        "indices": indices,
        "raw_debug": "\n".join(raw_debug_entries),
    }


def load_model_change_voice_raw(model_name: str, protect1: float, protect2: float):
    """
    Call /infer_change_voice and return the raw response (or error).
    """
    try:
        res = client.predict(model_name, float(protect1), float(protect2), api_name="/infer_change_voice")
        return {"success": True, "raw": res}
    except Exception as e:
        return {"success": False, "error": f"{e}\n{traceback.format_exc()}"}


def parse_infer_change_response(res):
    """
    Parse the common return tuple from /infer_change_voice.
    """
    parsed = {"speaker_id": None, "protect1": None, "protect2": None, "index_choice": None, "raw": res}
    try:
        if isinstance(res, (list, tuple)) and len(res) > 0:
            if isinstance(res[0], (int, float)):
                parsed["speaker_id"] = int(res[0])
            elif isinstance(res[0], str) and res[0].isdigit():
                parsed["speaker_id"] = int(res[0])
            if len(res) > 1 and isinstance(res[1], (int, float)):
                parsed["protect1"] = float(res[1])
            if len(res) > 2 and isinstance(res[2], (int, float)):
                parsed["protect2"] = float(res[2])
            for item in res:
                if isinstance(item, str) and (".index" in item or "assets/indices" in item or "logs/" in item):
                    parsed["index_choice"] = item
                    break
    except Exception:
        parsed["parse_error"] = traceback.format_exc()
    return parsed


# -------------------------
# Inference
# -------------------------
def run_inference(
    model_name: str,
    index_choice: Optional[str],
    speaker_id: int,
    input_path: str,        # <-- must be a string now
    transpose: int,
    f0_path: Optional[str],
    pitch_algo: str,
    feature_index_path: Optional[str],
    search_ratio: float,
    median_filter: int,
    resample_rate: int,
    volume_scale: float,
    protect_voiceless: float,
):
    try:
        # Validate input_path strictly
        if not input_path or not isinstance(input_path, str) or not os.path.exists(input_path):
            return {"success": False, "error": f"Invalid input_path: {input_path}"}

        # 1) Load model
        client.predict(model_name, float(protect_voiceless), float(protect_voiceless), api_name="/infer_change_voice")

        # 2) Call infer_convert
        # IMPORTANT: gradio_client 0.6.1 cannot handle None for File inputs (will attempt to Path(None))
        # Instead of passing None/empty path (which triggers upload errors) or /dev/null (which remote tries to parse),
        # create a minimal valid f0 file when user didn't provide one.
        created_tmp_f0 = None
        if f0_path and isinstance(f0_path, str) and os.path.exists(f0_path):
            f0_arg = f0_path
        else:
            # Minimal valid CSV line: frame,pitch
            tmpf = tempfile.NamedTemporaryFile(delete=False, suffix=".csv")
            tmpf.write(b"0,0\n")
            tmpf.close()
            f0_arg = tmpf.name
            created_tmp_f0 = tmpf.name
        feature_index_arg = feature_index_path or (index_choice or "")

        try:
            result = client.predict(
                int(speaker_id),
                input_path,
                int(transpose),
                f0_arg,
                pitch_algo,
                None,
                feature_index_arg,
                float(search_ratio),
                int(median_filter),
                int(resample_rate),
                float(volume_scale),
                float(protect_voiceless),
                api_name="/infer_convert",
            )
        except Exception as e_single:
            # Many RVC servers expect the audio path to exist on the server for /infer_convert (Textbox input),
            # which won't work when we only have a local file. Fall back to /infer_convert_batch by uploading the file.
            try:
                batch_info = client.predict(
                    int(speaker_id),
                    "",  # no folder path (so uploaded files are used)
                    "/tmp/rvc_client_outputs",  # valid output folder on remote
                    [input_path],  # upload the local file to server
                    int(transpose),
                    pitch_algo,
                    None,  # feature index file path textbox
                    feature_index_arg,  # dropdown index choice
                    float(search_ratio),
                    int(median_filter),
                    int(resample_rate),
                    float(volume_scale),
                    float(protect_voiceless),
                    "wav",  # export format default
                    api_name="/infer_convert_batch",
                )
                # Batch returns only text info
                return {
                    "success": True,
                    "output_info": str(batch_info) if batch_info is not None else "",
                    "audio_path_or_url": None,
                    "downloadable_file": None,
                    "full_result": batch_info,
                    "note": "Used batch fallback with uploaded file because single-file endpoint likely requires a server-side path.",
                }
            except Exception as e_batch:
                raise RuntimeError(
                    "Single-file and batch inference both failed. The server may require a server-side audio path or a different export format."
                ) from e_batch
        finally:
            # Clean up temp f0 file if we created one
            if created_tmp_f0 and os.path.exists(created_tmp_f0):
                try:
                    os.remove(created_tmp_f0)
                except Exception:
                    pass

        # Parse result
        output_info = ""
        audio_path_or_url = None
        if isinstance(result, (list, tuple)):
            if len(result) >= 1:
                output_info = str(result[0]) if result[0] is not None else ""
            if len(result) >= 2:
                audio_path_or_url = result[1]
        else:
            output_info = str(result)
            audio_path_or_url = None

        downloadable_file = None
        if isinstance(audio_path_or_url, str) and audio_path_or_url.startswith("http"):
            try:
                r = requests.get(audio_path_or_url, stream=True, timeout=30)
                r.raise_for_status()
                fname = os.path.basename(audio_path_or_url.split("?")[0]) or "rvc_output.wav"
                local_tmp = os.path.join(tempfile.gettempdir(), fname)
                with open(local_tmp, "wb") as f:
                    for chunk in r.iter_content(chunk_size=8192):
                        if chunk:
                            f.write(chunk)
                downloadable_file = local_tmp
            except Exception:
                downloadable_file = None

        return {
            "success": True,
            "output_info": output_info,
            "audio_path_or_url": audio_path_or_url,
            "downloadable_file": downloadable_file,
            "full_result": result,
        }
    except Exception as e:
        return {"success": False, "error": f"{e}\n{traceback.format_exc()}"}



# -------------------------
# Gradio app
# -------------------------
def build_demo():
    with gr.Blocks(title="RVC WebUI — Remote Client") as demo:
        gr.Markdown("## RVC WebUI Remote Client\nSelect model, index, upload audio, run inference. Uses your RVC WebUI API via `gradio_client`.")
        with gr.Row():
            with gr.Column(scale=1):
                model_dd = gr.Dropdown(label="Model (.pth)", choices=[], value=None)
                index_dd = gr.Dropdown(label="Index (auto-detected)", choices=[], value=None)
                btn_refresh = gr.Button("Refresh models & indices")
                refresh_status = gr.Textbox(label="Refresh status", interactive=False)

                protect1 = gr.Slider(0.0, 0.5, value=0.0, label="Protect voiceless consonants (slider 1)")
                protect2 = gr.Slider(0.0, 0.5, value=0.0, label="Protect voiceless consonants (slider 2)")
                btn_load = gr.Button("Load model (change voice)")
                load_status = gr.Textbox(label="Load model status / response", interactive=False)

            with gr.Column(scale=2):
                input_file = gr.File(label="Input audio (browse)", file_count="single", file_types=["audio"])
                speaker_slider = gr.Slider(0, 2333, value=0, step=1, label="Select Speaker/Singer ID")
                transpose = gr.Number(value=0, precision=0, label="Transpose (semitones, -12..12)")
                f0_file = gr.File(label="F0 curve file (optional)", file_count="single", file_types=["text"], optional=True)
                pitch_algo = gr.Radio(choices=["pm", "harvest", "crepe", "rmvpe"], value="pm", label="Pitch extraction algorithm")
                search_ratio = gr.Slider(0.0, 1.0, value=0.0, label="Search feature ratio (controls accent strength)")
                median_filter = gr.Slider(0, 7, value=0, step=1, label="Median filter radius (>=3 applies median filter)")
                resample_rate = gr.Slider(0, 48000, value=0, step=1, label="Resample output rate (0 = no resample)")
                volume_scale = gr.Slider(0.0, 1.0, value=0.0, label="Volume envelope scaling (0..1)")
                protect_voiceless = gr.Slider(0.0, 0.5, value=0.0, label="Protect voiceless consonants (convert-time)")
                run_btn = gr.Button("Run inference")
                output_info = gr.Textbox(label="Output information", interactive=False)
                output_audio = gr.Audio(label="Output audio (if provided as URL or downloaded)", visible=False)
                download_file = gr.File(label="Downloaded audio (if fetched)", visible=False)

        # Callbacks
        def do_refresh():
            info = refresh_models_and_indices()
            if not info["success"]:
                return gr.update(choices=[], value=None), gr.update(choices=[], value=None), f"Error/empty. Raw:\n{info.get('raw_debug')}"
            models = info["models"]
            indices = info["indices"]
            mval = models[0] if models else None
            ival = indices[0] if indices else None
            status = f"Loaded {len(models)} model(s), {len(indices)} index file(s).\nRaw:\n{info.get('raw_debug')}"
            return gr.update(choices=models, value=mval), gr.update(choices=indices, value=ival), status

        btn_refresh.click(fn=do_refresh, inputs=None, outputs=[model_dd, index_dd, refresh_status])

        def do_load_model(mdl, p1, p2):
            if not mdl:
                return "No model selected", gr.update(value=0), gr.update(choices=None, value=None)
            raw_resp = load_model_change_voice_raw(mdl, p1, p2)
            if not raw_resp["success"]:
                return f"Error: {raw_resp.get('error')}", gr.update(value=0), gr.update(choices=None, value=None)
            parsed = parse_infer_change_response(raw_resp["raw"])
            status_text = f"Load response raw: {repr(raw_resp['raw'])}"
            speaker_update = gr.update(value=(parsed["speaker_id"] if parsed["speaker_id"] is not None else 0))
            index_update = gr.update(value=parsed["index_choice"]) if parsed.get("index_choice") else gr.update()
            return status_text, speaker_update, index_update

        btn_load.click(fn=do_load_model, inputs=[model_dd, protect1, protect2], outputs=[load_status, speaker_slider, index_dd])

        def do_run(
            model_choice,
            index_choice,
            speaker,
            input_file_obj,
            transpose_val,
            f0_obj,
            pitch_alg,
            feature_index_path_text,
            search_ratio_val,
            median_filter_val,
            resample_val,
            volume_val,
            protect_val,
        ):
            # Debug raw object
            print("DEBUG: input_file_obj (raw) ->", repr(input_file_obj))
            print("DEBUG: input_file_obj.name ->", repr(getattr(input_file_obj, "name", None)))
            import sys
            sys.stdout.flush()

            if model_choice is None:
                return "No model selected", gr.update(visible=False), gr.update(visible=False)

            # --- Robustly resolve input audio ---
            input_resolved = None
            if hasattr(input_file_obj, "name") and isinstance(input_file_obj.name, str):
                input_resolved = input_file_obj.name
            else:
                input_resolved = resolve_file_path(input_file_obj)

            if not input_resolved or not os.path.exists(input_resolved):
                return (
                    f"Error: could not resolve input audio file. Got: {input_resolved}",
                    gr.update(visible=False),
                    gr.update(visible=False),
                )

            # --- Resolve optional f0 ---
            f0_resolved = None
            if f0_obj:
                if hasattr(f0_obj, "name") and isinstance(f0_obj.name, str):
                    f0_resolved = f0_obj.name
                else:
                    f0_resolved = resolve_file_path(f0_obj)

            out = run_inference(
                model_choice,
                index_choice,
                int(speaker),
                input_resolved,           # always a string path here
                int(transpose_val or 0),
                f0_resolved,              # None or resolved path
                pitch_alg,
                feature_index_path_text or index_choice,
                float(search_ratio_val or 0.0),
                int(median_filter_val or 0),
                int(resample_val or 0),
                float(volume_val or 0.0),
                float(protect_val or 0.0),
            )

            if not out["success"]:
                return f"Error: {out.get('error')}", gr.update(visible=False), gr.update(visible=False)

            info_text = out.get("output_info", "")
            audio_path_or_url = out.get("audio_path_or_url")
            downloadable = out.get("downloadable_file")

            if downloadable:
                return info_text, gr.update(value=downloadable, visible=True), gr.update(value=downloadable, visible=True)
            else:
                if isinstance(audio_path_or_url, str) and audio_path_or_url.startswith("http"):
                    return info_text, gr.update(value=audio_path_or_url, visible=True), gr.update(visible=False)
                info_text = (info_text or "") + f"\n\nRemote returned: {audio_path_or_url}"
                return info_text, gr.update(visible=False), gr.update(visible=False)



        run_btn.click(
            fn=do_run,
            inputs=[
                model_dd,
                index_dd,
                speaker_slider,
                input_file,
                transpose,
                f0_file,
                pitch_algo,
                index_dd,
                search_ratio,
                median_filter,
                resample_rate,
                volume_scale,
                protect_voiceless,
            ],
            outputs=[output_info, output_audio, download_file],
        )

    return demo


if __name__ == "__main__":
    demo = build_demo()
    demo.launch(server_name="0.0.0.0", share=False)