import { useState, useEffect } from "react";
import { router } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  ScrollView,
  Switch,
  Modal,
  TextInput,
  Alert,
  AppState,
  PermissionsAndroid,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import AsyncStorage from "@react-native-async-storage/async-storage";

import SeletorSom, {
  SOM_PADRAO,
  type SomAlarme,
} from "../components/SeletorSom";

import AlarmEngine from "../modules/alarm-engine";

type Alarme = {
  id: string;
  hora: string;
  nome: string;
  dias: number[];
  ativo: boolean;
  som: SomAlarme;
  vibracao: boolean;
};

const CHAVE_ALARMES = "@relogioplus_alarmes";

const semana = ["D", "S", "T", "Q", "Q", "S", "S"];

export default function AlarmesScreen() {
  const insets = useSafeAreaInsets();
  const [som, setSom] = useState<SomAlarme>(SOM_PADRAO);
  const [vibracao, setVibracao] = useState(true);
  const [seletorSom, setSeletorSom] = useState(false);
  const [carregado, setCarregado] = useState(false);

  const [alarmes, setAlarmes] = useState<Alarme[]>([]);
  const [modal, setModal] = useState(false);
  const [editando, setEditando] = useState<string | null>(null);
  const [hora, setHora] = useState("07");
  const [minuto, setMinuto] = useState("00");
  const [nome, setNome] = useState("");
  const [dias, setDias] = useState<number[]>([]);
  const [erro, setErro] = useState("");

  async function verificarPermissoes() {
    if (Platform.OS !== "android") {
      return false;
    }

    if (Number(Platform.Version) >= 33) {
      const resultado = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
      );

      if (resultado !== PermissionsAndroid.RESULTS.GRANTED) {
        Alert.alert(
          "Permissão necessária",
          "Permita as notificações para utilizar o despertador.",
        );

        return false;
      }
    }

    if (!(await AlarmEngine.podeAgendar())) {
      await AlarmEngine.solicitarPermissaoAlarmes();

      return false;
    }

    if (!(await AlarmEngine.podeTelaInteira())) {
      await AlarmEngine.solicitarTelaInteira();

      return false;
    }

    return true;
  }

  useEffect(() => {
    let montado = true;

    async function carregarAlarmes() {
      try {
        const dados = await AsyncStorage.getItem(CHAVE_ALARMES);

        if (dados) {
          const lista: Alarme[] = JSON.parse(dados);

          const atualizados = await Promise.all(
            lista.map(async (alarme) => {
              const ativo = alarme.ativo
                ? await AlarmEngine.estaAgendado(alarme.id)
                : false;

              return {
                ...alarme,
                ativo,
                som: alarme.som ?? SOM_PADRAO,
                vibracao: alarme.vibracao ?? true,
              };
            }),
          );

          if (montado) {
            setAlarmes(atualizados);
          }
        }

        if (montado) {
          setCarregado(true);
        }
      } catch (error) {
        console.error("Erro ao carregar alarmes:", error);
      }
    }

    carregarAlarmes();

    return () => {
      montado = false;
    };
  }, []);

  useEffect(() => {
    if (!carregado) {
      return;
    }

    AsyncStorage.setItem(CHAVE_ALARMES, JSON.stringify(alarmes)).catch(
      (error) => {
        console.error("Erro ao salvar alarmes:", error);
      },
    );
  }, [alarmes, carregado]);

  useEffect(() => {
    if (!carregado) {
      return;
    }

    let consultando = false;
    let montado = true;

    async function sincronizarAlarmes() {
      if (consultando || AppState.currentState !== "active") {
        return;
      }

      consultando = true;

      try {
        const ativos = alarmes.filter((alarme) => alarme.ativo);

        const resultados = await Promise.all(
          ativos.map(async (alarme) => ({
            alarme,
            ativo: await AlarmEngine.estaAgendado(alarme.id),
          })),
        );

        if (!montado) {
          return;
        }

        const desativados = new Set(
          resultados.filter((item) => !item.ativo).map((item) => item.alarme),
        );

        if (desativados.size > 0) {
          setAlarmes((anteriores) =>
            anteriores.map((alarme) =>
              desativados.has(alarme)
                ? {
                    ...alarme,
                    ativo: false,
                  }
                : alarme,
            ),
          );
        }
      } catch (error) {
        console.error("Erro ao sincronizar alarmes:", error);
      } finally {
        consultando = false;
      }
    }

    const inscricao = AppState.addEventListener("change", (estado) => {
      if (estado === "active") {
        sincronizarAlarmes();
      }
    });

    const intervalo = setInterval(sincronizarAlarmes, 2000);

    return () => {
      montado = false;

      inscricao.remove();

      clearInterval(intervalo);
    };
  }, [alarmes, carregado]);

  function novoAlarme() {
    setEditando(null);
    setHora("07");
    setMinuto("00");
    setNome("");
    setDias([]);
    setErro("");
    setSom(SOM_PADRAO);
    setVibracao(true);
    setModal(true);
  }

  function editarAlarme(alarme: Alarme) {
    const [h, m] = alarme.hora.split(":");

    setEditando(alarme.id);
    setHora(h);
    setMinuto(m);
    setNome(alarme.nome);
    setDias(alarme.dias);
    setErro("");
    setSom(alarme.som ?? SOM_PADRAO);
    setVibracao(alarme.vibracao ?? true);
    setModal(true);
  }

  async function salvarAlarme() {
    const h = Number(hora);
    const m = Number(minuto);

    if (
      !hora.trim() ||
      !minuto.trim() ||
      !Number.isInteger(h) ||
      !Number.isInteger(m) ||
      h < 0 ||
      h > 23 ||
      m < 0 ||
      m > 59
    ) {
      setErro("Informe um horário válido.");

      return;
    }

    if (som.tipo === "silencioso" && !vibracao) {
      setErro("Selecione um som ou ative a vibração.");

      return;
    }

    const alarme: Alarme = {
      id: editando ?? Date.now().toString(),

      hora: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`,

      nome: nome.trim() || "Despertador",

      dias: [...dias].sort((a, b) => a - b),

      ativo: true,

      som,

      vibracao,
    };

    try {
      if (!(await verificarPermissoes())) {
        return;
      }

      await AlarmEngine.agendar(JSON.stringify(alarme));

      setAlarmes((anteriores) =>
        editando
          ? anteriores.map((item) => (item.id === editando ? alarme : item))
          : [...anteriores, alarme],
      );

      setModal(false);
    } catch {
      setErro("Não foi possível programar o alarme.");
    }
  }

  async function alternarAlarme(id: string) {
    const alarme = alarmes.find((item) => item.id === id);

    if (!alarme) {
      return;
    }

    const atualizado = {
      ...alarme,
      ativo: !alarme.ativo,
    };

    try {
      if (atualizado.ativo) {
        if (!(await verificarPermissoes())) {
          return;
        }

        await AlarmEngine.agendar(JSON.stringify(atualizado));
      } else {
        await AlarmEngine.cancelar(id);
      }

      setAlarmes((anteriores) =>
        anteriores.map((item) => (item.id === id ? atualizado : item)),
      );
    } catch {
      Alert.alert("RelógioPlus", "Não foi possível alterar o alarme.");
    }
  }

  async function excluirAlarme(id: string) {
    try {
      await AlarmEngine.cancelar(id);

      setAlarmes((anteriores) => anteriores.filter((item) => item.id !== id));
    } catch {
      Alert.alert("RelógioPlus", "Não foi possível excluir o alarme.");
    }
  }

  function selecionarDia(dia: number) {
    setDias((anteriores) =>
      anteriores.includes(dia)
        ? anteriores.filter((item) => item !== dia)
        : [...anteriores, dia],
    );
  }

  return (
    <ImageBackground
      source={require("../assets/images/relogioplus-fundo.png")}
      style={styles.fundo}
      resizeMode="cover"
    >
      <View style={[styles.cabecalho, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity
          style={styles.botaoIcone}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={25} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.titulo}>Alarmes</Text>

        <TouchableOpacity style={styles.botaoIcone} onPress={novoAlarme}>
          <Ionicons name="add" size={30} color="#9DDCFA" />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.conteudo,
          { paddingBottom: insets.bottom + 24 },
        ]}
      >
        {alarmes.length === 0 ? (
          <View style={styles.vazio}>
            <Ionicons name="alarm-outline" size={85} color="#9DDCFA" />

            <Text style={styles.vazioTitulo}>Nenhum alarme</Text>

            <Text style={styles.vazioDescricao}>
              Adicione um alarme para começar.
            </Text>

            <TouchableOpacity
              style={styles.botaoAdicionar}
              onPress={novoAlarme}
            >
              <Ionicons name="add" size={23} color="#17212B" />

              <Text style={styles.botaoAdicionarTexto}>Novo alarme</Text>
            </TouchableOpacity>
          </View>
        ) : (
          alarmes.map((alarme) => (
            <View key={alarme.id} style={styles.card}>
              <View style={styles.cardSuperior}>
                <TouchableOpacity
                  style={styles.informacoes}
                  onPress={() => editarAlarme(alarme)}
                >
                  <Text
                    style={[styles.horario, !alarme.ativo && { opacity: 0.4 }]}
                  >
                    {alarme.hora}
                  </Text>

                  <Text style={styles.nome}>{alarme.nome}</Text>
                </TouchableOpacity>

                <Switch
                  value={alarme.ativo}
                  onValueChange={() => alternarAlarme(alarme.id)}
                  trackColor={{
                    false: "#555B65",
                    true: "#559BBC",
                  }}
                  thumbColor={alarme.ativo ? "#9DDCFA" : "#D1D5DB"}
                />
              </View>

              <View style={styles.cardInferior}>
                <View style={styles.diasLinha}>
                  {semana.map((dia, index) => (
                    <View
                      key={index}
                      style={[
                        styles.diaPequeno,
                        alarme.dias.includes(index) && styles.diaAtivo,
                      ]}
                    >
                      <Text
                        style={[
                          styles.diaTexto,
                          alarme.dias.includes(index) && styles.diaTextoAtivo,
                        ]}
                      >
                        {dia}
                      </Text>
                    </View>
                  ))}
                </View>

                <TouchableOpacity onPress={() => excluirAlarme(alarme.id)}>
                  <Ionicons name="trash-outline" size={22} color="#F87171" />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <Modal
        visible={modal}
        transparent
        animationType="fade"
        onRequestClose={() => setModal(false)}
      >
        <View style={styles.modalFundo}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitulo}>
              {editando ? "Editar alarme" : "Novo alarme"}
            </Text>

            <View style={styles.horaLinha}>
              <TextInput
                style={styles.campoHora}
                value={hora}
                onChangeText={setHora}
                keyboardType="number-pad"
                maxLength={2}
                selectTextOnFocus
              />

              <Text style={styles.separador}>:</Text>

              <TextInput
                style={styles.campoHora}
                value={minuto}
                onChangeText={setMinuto}
                keyboardType="number-pad"
                maxLength={2}
                selectTextOnFocus
              />
            </View>

            <TextInput
              style={styles.campoNome}
              placeholder="Nome do alarme"
              placeholderTextColor="#9CA3AF"
              value={nome}
              onChangeText={setNome}
            />

            <Text style={styles.rotulo}>Repetir</Text>

            <View style={styles.semana}>
              {semana.map((dia, index) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.dia, dias.includes(index) && styles.diaAtivo]}
                  onPress={() => selecionarDia(index)}
                >
                  <Text
                    style={[
                      styles.diaTexto,
                      dias.includes(index) && styles.diaTextoAtivo,
                    ]}
                  >
                    {dia}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.opcoesAlarme}>
              <TouchableOpacity
                style={styles.opcaoAlarme}
                onPress={() => setSeletorSom(true)}
              >
                <Ionicons
                  name="notifications-outline"
                  size={24}
                  color="#9DDCFA"
                />

                <View style={styles.opcaoInfo}>
                  <Text style={styles.opcaoTitulo}>Som do alarme</Text>

                  <Text style={styles.opcaoDescricao} numberOfLines={1}>
                    {som.nome}
                  </Text>
                </View>

                <Ionicons name="chevron-forward" size={21} color="#D1D5DB" />
              </TouchableOpacity>

              <View style={styles.opcaoAlarme}>
                <Ionicons
                  name="phone-portrait-outline"
                  size={24}
                  color="#9DDCFA"
                />

                <View style={styles.opcaoInfo}>
                  <Text style={styles.opcaoTitulo}>Vibração</Text>
                </View>

                <Switch
                  value={vibracao}
                  onValueChange={setVibracao}
                  trackColor={{
                    false: "#555B65",
                    true: "#559BBC",
                  }}
                  thumbColor={vibracao ? "#9DDCFA" : "#D1D5DB"}
                />
              </View>
            </View>

            {erro !== "" && <Text style={styles.erro}>{erro}</Text>}

            <View style={styles.botoes}>
              <TouchableOpacity
                style={styles.cancelar}
                onPress={() => setModal(false)}
              >
                <Text style={styles.cancelarTexto}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.salvar} onPress={salvarAlarme}>
                <Text style={styles.salvarTexto}>Salvar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      <SeletorSom
        visivel={seletorSom}
        selecionado={som}
        onSelecionar={setSom}
        onFechar={() => setSeletorSom(false)}
      />
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  fundo: {
    flex: 1,
    backgroundColor: "#24262B",
  },

  cabecalho: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 20,
  },

  botaoIcone: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.10)",
    alignItems: "center",
    justifyContent: "center",
  },

  titulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 23,
    color: "#FFFFFF",
  },

  conteudo: {
    flexGrow: 1,
    paddingHorizontal: 16,
    gap: 14,
  },

  vazio: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 70,
  },

  vazioTitulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 22,
    color: "#FFFFFF",
    marginTop: 20,
  },

  vazioDescricao: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: "#D1D5DB",
    marginTop: 6,
  },

  botaoAdicionar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#9DDCFA",
    borderRadius: 18,
    paddingHorizontal: 24,
    paddingVertical: 13,
    marginTop: 25,
  },

  botaoAdicionarTexto: {
    fontFamily: "Poppins_600SemiBold",
    color: "#17212B",
    fontSize: 14,
  },

  card: {
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.20)",
    padding: 18,
  },

  cardSuperior: {
    flexDirection: "row",
    alignItems: "center",
  },

  informacoes: {
    flex: 1,
  },

  horario: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 38,
    color: "#FFFFFF",
  },

  nome: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: "#D1D5DB",
  },

  cardInferior: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 16,
  },

  diasLinha: {
    flexDirection: "row",
    gap: 5,
  },

  diaPequeno: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.07)",
    alignItems: "center",
    justifyContent: "center",
  },

  diaAtivo: {
    backgroundColor: "#9DDCFA",
  },

  diaTexto: {
    fontFamily: "Poppins_500Medium",
    fontSize: 12,
    color: "#D1D5DB",
  },

  diaTextoAtivo: {
    color: "#17212B",
  },

  modalFundo: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    padding: 20,
  },

  modalCard: {
    backgroundColor: "#363A42",
    borderRadius: 26,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.20)",
  },

  modalTitulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 21,
    color: "#FFFFFF",
    textAlign: "center",
  },

  horaLinha: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 24,
    gap: 10,
  },

  campoHora: {
    width: 90,
    height: 80,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.10)",
    fontFamily: "Poppins_600SemiBold",
    fontSize: 38,
    color: "#FFFFFF",
    textAlign: "center",
  },

  separador: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 35,
    color: "#FFFFFF",
  },

  campoNome: {
    backgroundColor: "rgba(255,255,255,0.10)",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: "Poppins_400Regular",
    color: "#FFFFFF",
    fontSize: 14,
  },

  rotulo: {
    fontFamily: "Poppins_500Medium",
    color: "#FFFFFF",
    fontSize: 14,
    marginTop: 22,
    marginBottom: 12,
  },

  semana: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 4,
  },

  dia: {
    flex: 1,
    maxWidth: 38,
    aspectRatio: 1,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.10)",
    alignItems: "center",
    justifyContent: "center",
  },

  erro: {
    fontFamily: "Poppins_400Regular",
    color: "#F87171",
    fontSize: 12,
    marginTop: 12,
    textAlign: "center",
  },

  botoes: {
    flexDirection: "row",
    gap: 12,
    marginTop: 28,
  },

  cancelar: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.10)",
    borderRadius: 15,
    paddingVertical: 13,
    alignItems: "center",
  },

  cancelarTexto: {
    fontFamily: "Poppins_500Medium",
    color: "#FFFFFF",
    fontSize: 14,
  },

  salvar: {
    flex: 1,
    backgroundColor: "#9DDCFA",
    borderRadius: 15,
    paddingVertical: 13,
    alignItems: "center",
  },

  salvarTexto: {
    fontFamily: "Poppins_600SemiBold",
    color: "#17212B",
    fontSize: 14,
  },

  opcoesAlarme: {
    marginTop: 20,
    gap: 10,
  },

  opcaoAlarme: {
    minHeight: 65,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: "rgba(42,46,54,0.95)",
    borderWidth: 1.5,
    borderTopColor: "rgba(255,255,255,0.30)",
    borderLeftColor: "rgba(255,255,255,0.18)",
    borderRightColor: "rgba(0,0,0,0.45)",
    borderBottomColor: "rgba(0,0,0,0.65)",
    borderBottomWidth: 4,
    elevation: 4,
    shadowColor: "#000000",
  },

  opcaoInfo: {
    flex: 1,
  },

  opcaoTitulo: {
    fontFamily: "Poppins_500Medium",
    fontSize: 14,
    color: "#FFFFFF",
  },

  opcaoDescricao: {
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    color: "#9DDCFA",
    marginTop: 3,
  },
});
