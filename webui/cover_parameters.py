"""Read the sampling chain that produced a saved prompt cover."""
import json
from collections import deque

from PIL import Image

SAMPLERS = {'KSampler', 'KSamplerAdvanced', 'SamplerCustomAdvanced'}
FIELDS = ('steps', 'cfg', 'sampler_name', 'scheduler', 'denoise', 'start_at_step', 'end_at_step')


def upstream(graph, link):
    queue = deque([link])
    seen = set()
    while queue:
        value = queue.popleft()
        if not isinstance(value, list) or len(value) != 2 or not isinstance(value[0], (str, int)):
            continue
        key = str(value[0])
        node = graph.get(key)
        if key in seen or not isinstance(node, dict) or not isinstance(node.get('inputs'), dict):
            continue
        seen.add(key)
        yield key, node.get('class_type'), node['inputs']
        queue.extend(node['inputs'].values())


def from_graph(graph):
    if not isinstance(graph, dict):
        return {}, []
    for output in graph.values():
        if not isinstance(output, dict) or output.get('class_type') not in ('SaveImage', 'SaveImageAdvanced'):
            continue
        link = (output.get('inputs') or {}).get('images')
        stages, seen, sizes = [], set(), {}
        while True:
            sampler = next((n for n in upstream(graph, link) if n[1] in SAMPLERS), None)
            if not sampler or sampler[0] in seen:
                break
            key, kind, inputs = sampler
            seen.add(key)
            stage = {k: inputs[k] for k in FIELDS if isinstance(inputs.get(k), (int, float, str))}
            seed = inputs.get('seed', inputs.get('noise_seed'))
            model = inputs.get('model')
            if kind == 'SamplerCustomAdvanced':
                def source(slot):
                    return next(upstream(graph, inputs.get(slot)), ('', '', {}))
                _, _, noise = source('noise')
                seed = noise.get('noise_seed')
                _, _, guider = source('guider')
                model = guider.get('model')
                if isinstance(guider.get('cfg'), (float, int)):
                    stage['cfg'] = guider['cfg']
                _, _, algorithm = source('sampler')
                if isinstance(algorithm.get('sampler_name'), str):
                    stage['sampler_name'] = algorithm['sampler_name']
                schedule, values = source('sigmas')[1:]
                if schedule == 'ManualSigmas' and isinstance(values.get('sigmas'), str):
                    stage['scheduler'] = schedule
                    stage['steps'] = max(0, len(values['sigmas'].strip(', ').split(',')) - 1)
                elif isinstance(values.get('steps'), int):
                    stage['steps'] = values['steps']
                    stage['scheduler'] = values.get('scheduler', schedule)
            if isinstance(seed, int):
                stage['seed'] = str(seed)
            for _, _, fields in upstream(graph, model):
                name = fields.get('unet_name') or fields.get('ckpt_name')
                if isinstance(name, str) and name:
                    stage['model'] = name
                    break
            stages.append(stage)
            link = inputs.get('latent_image')
            for _, _, fields in upstream(graph, link):
                if all(isinstance(fields.get(k), int) and fields[k] > 0 for k in ('width', 'height')):
                    sizes['base_size'] = [fields['width'], fields['height']]
                    break
        if stages:
            return sizes, list(reversed(stages))
    return {}, []


def read(directory, cover_id):
    original = next(directory.glob(cover_id + '-original.*'), None)
    details, stages = {}, []
    if original:
        with Image.open(original) as image:
            width, height = image.size
            if image.getexif().get(274) in (5, 6, 7, 8):
                width, height = height, width
            details['output_size'] = [width, height]
            raw = image.info.get('prompt')
            if isinstance(raw, str):
                try:
                    sizes, stages = from_graph(json.loads(raw))
                    details.update(sizes)
                except (ValueError, RecursionError):
                    pass

    # The source snapshot stays with the cover even if the output is moved.
    source = directory / (cover_id + '-source.json')
    if source.is_file():
        job = json.loads(source.read_text(encoding='utf-8')).get('job') or {}
        for key in ('generation_workflow', 'ratio', 'image_resolution', 'moss_upscale', 'workflow_settings'):
            if job.get(key) is not None:
                details[key] = job[key]
        if 'base_size' not in details and job.get('width') and job.get('height'):
            details['base_size'] = [job['width'], job['height']]
        primary = {k: job[k] for k in FIELDS if job.get(k) is not None}
        if job.get('seed') is not None:
            primary['seed'] = str(job['seed'])
        model = job.get('model_file') or job.get('generation_model') or job.get('edit_model') or job.get('upscale_model')
        if model:
            primary['model'] = model
        if primary:
            if stages:
                stages[0] = {**primary, **stages[0]}
            else:
                stages.append(primary)
    return {**details, 'stages': stages}
