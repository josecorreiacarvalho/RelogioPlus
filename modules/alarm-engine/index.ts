import { requireNativeModule } from "expo-modules-core";

export type Toque = {
  nome: string;
  uri: string;
};

type AlarmEngineType = {
  listarToques(): Promise<Toque[]>;

  toquePadrao(): Promise<string>;

  reproduzirToque(uri: string): Promise<boolean>;

  pararToque(): Promise<boolean>;

  podeAgendar(): Promise<boolean>;

  estaAgendado(id: string): Promise<boolean>;

  solicitarPermissaoAlarmes(): Promise<boolean>;

  podeTelaInteira(): Promise<boolean>;

  solicitarTelaInteira(): Promise<boolean>;

  agendar(dados: string): Promise<number>;

  cancelar(id: string): Promise<boolean>;
};

const AlarmEngine =
  requireNativeModule<AlarmEngineType>("AlarmEngine");

export default AlarmEngine;