import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

const ADO_BASE_URL = process.env.ADO_BASE_URL!;
const PAT = process.env.ADO_PAT!;
const AUTH_HEADER = `Basic ${Buffer.from(`:${PAT}`).toString('base64')}`;

export async function listPipelines() {
  const url = `${ADO_BASE_URL}/_apis/build/definitions?api-version=6.0`;
  const res = await axios.get(url, { headers: { Authorization: AUTH_HEADER } });
  return res.data.value.map((p: any) => p.name);
}

export async function triggerPipeline(pipelineName: string) {
  // Find pipeline ID first
  const list = await listPipelines();
  if (!list.includes(pipelineName)) throw new Error(`Pipeline '${pipelineName}' not found`);

  const defUrl = `${ADO_BASE_URL}/_apis/build/definitions?name=${pipelineName}&api-version=6.0`;
  const defRes = await axios.get(defUrl, { headers: { Authorization: AUTH_HEADER } });
  const pipelineId = defRes.data.value[0].id;

  const triggerUrl = `${ADO_BASE_URL}/_apis/build/builds?api-version=6.0`;
  const payload = { definition: { id: pipelineId } };

  const res = await axios.post(triggerUrl, payload, { headers: { Authorization: AUTH_HEADER } });
  return res.data;
}
