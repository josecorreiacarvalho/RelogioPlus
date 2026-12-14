import { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as DocumentPicker from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import AlarmEngine, { type Toque } from "../modules/alarm-engine";

export type SomAlarme = {
  nome: string;
  uri: string;
  tipo: "padrao" | "sistema" | "musica" | "silencioso";
};

export const SOM_PADRAO: SomAlarme = {
  nome: "Som padrão",
  uri: "",
  tipo: "padrao",
};

type Props = {
  visivel: boolean;
  selecionado: SomAlarme;
  onSelecionar: (som: SomAlarme) => void;
  onFechar: () => void;
};

export default function SeletorSom({
  visivel,
  selecionado,
  onSelecionar,
  onFechar,
}: Props) {
  const insets = useSafeAreaInsets();

  const [aba, setAba] = useState<"sons" | "musicas">("sons");
  const [toques, setToques] = useState<Toque[]>([]);
  const [musicas, setMusicas] = useState<SomAlarme[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [reproduzindo, setReproduzindo] = useState<string | null>(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (!visivel) {
      AlarmEngine.pararToque().catch(() => {});
      setReproduzindo(null);
      return;
    }

    setAba(selecionado.tipo === "musica" ? "musicas" : "sons");
    setErro("");

    if (selecionado.tipo === "musica") {
      setMusicas((anteriores) =>
        anteriores.some((item) => item.uri === selecionado.uri)
          ? anteriores
          : [...anteriores, selecionado],
      );
    }

    carregarToques();

    return () => {
      AlarmEngine.pararToque().catch(() => {});
    };
  }, [visivel, selecionado]);

  async function carregarToques() {
    setCarregando(true);

    try {
      const lista = await AlarmEngine.listarToques();

      setToques(lista);
    } catch {
      setErro("Não foi possível carregar os sons do Android.");
    } finally {
      setCarregando(false);
    }
  }

  async function pararPrevia() {
    try {
      await AlarmEngine.pararToque();
    } catch {
      // A prévia pode já estar encerrada.
    }

    setReproduzindo(null);
  }

  async function reproduzir(som: SomAlarme) {
    setErro("");

    if (reproduzindo === som.uri) {
      await pararPrevia();
      return;
    }

    await pararPrevia();

    try {
      const uri =
        som.tipo === "padrao"
          ? await AlarmEngine.toquePadrao()
          : som.uri;

      await AlarmEngine.reproduzirToque(uri);

      setReproduzindo(som.uri);
    } catch {
      setErro("Não foi possível reproduzir este áudio.");
    }
  }

  async function adicionarMusica() {
    await pararPrevia();

    setErro("");

    try {
      const resultado = await DocumentPicker.getDocumentAsync({
        type: "audio/*",
        multiple: false,
        copyToCacheDirectory: true,
      });

      if (resultado.canceled) {
        return;
      }

      const arquivo = resultado.assets[0];

      const nomeSeguro = arquivo.name.replace(
        /[^a-zA-Z0-9._-]/g,
        "_",
      );

      const origem = new File(arquivo.uri);

      const destino = new File(
        Paths.document,
        `alarme_${Date.now()}_${nomeSeguro}`,
      );

      origem.copy(destino);

      const musica: SomAlarme = {
        nome: arquivo.name.replace(/\.[^.]+$/, ""),
        uri: destino.uri,
        tipo: "musica",
      };

      setMusicas((anteriores) => [...anteriores, musica]);
    } catch {
      setErro("Não foi possível adicionar a música.");
    }
  }

  async function escolher(som: SomAlarme) {
    await pararPrevia();

    onSelecionar(som);
    onFechar();
  }

  async function fechar() {
    await pararPrevia();

    onFechar();
  }

  async function trocarAba(novaAba: "sons" | "musicas") {
    await pararPrevia();

    setErro("");
    setAba(novaAba);
  }

  function renderizarSom(som: SomAlarme) {
    const ativo =
      selecionado.tipo === som.tipo &&
      selecionado.uri === som.uri;

    const tocando = reproduzindo === som.uri;

    return (
      <View
        key={`${som.tipo}:${som.uri}`}
        style={[
          styles.card,
          ativo && styles.cardSelecionado,
        ]}
      >
        <TouchableOpacity
          style={styles.informacoes}
          onPress={() => escolher(som)}
        >
          <Ionicons
            name={
              ativo
                ? "radio-button-on"
                : "radio-button-off"
            }
            size={23}
            color={ativo ? "#9DDCFA" : "#9CA3AF"}
          />

          <Text
            style={styles.nome}
            numberOfLines={2}
          >
            {som.nome}
          </Text>
        </TouchableOpacity>

        {som.tipo !== "silencioso" && (
          <TouchableOpacity
            style={styles.botaoPlay}
            onPress={() => reproduzir(som)}
          >
            <Ionicons
              name={tocando ? "stop" : "play"}
              size={20}
              color="#9DDCFA"
            />
          </TouchableOpacity>
        )}
      </View>
    );
  }

  return (
    <Modal
      visible={visivel}
      animationType="slide"
      onRequestClose={fechar}
      statusBarTranslucent
    >
      <View style={styles.fundo}>
        <View
          style={[
            styles.cabecalho,
            {
              paddingTop: insets.top + 12,
            },
          ]}
        >
          <TouchableOpacity
            style={styles.botaoIcone}
            onPress={fechar}
          >
            <Ionicons
              name="arrow-back"
              size={25}
              color="#FFFFFF"
            />
          </TouchableOpacity>

          <Text style={styles.titulo}>
            Som do alarme
          </Text>

          <View style={styles.espaco} />
        </View>

        <View style={styles.abas}>
          <TouchableOpacity
            style={[
              styles.aba,
              aba === "sons" && styles.abaAtiva,
            ]}
            onPress={() => trocarAba("sons")}
          >
            <Ionicons
              name="notifications-outline"
              size={21}
              color={
                aba === "sons"
                  ? "#17212B"
                  : "#9DDCFA"
              }
            />

            <Text
              style={[
                styles.abaTexto,
                aba === "sons" &&
                  styles.abaTextoAtivo,
              ]}
            >
              Sons
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.aba,
              aba === "musicas" && styles.abaAtiva,
            ]}
            onPress={() => trocarAba("musicas")}
          >
            <Ionicons
              name="musical-notes-outline"
              size={21}
              color={
                aba === "musicas"
                  ? "#17212B"
                  : "#9DDCFA"
              }
            />

            <Text
              style={[
                styles.abaTexto,
                aba === "musicas" &&
                  styles.abaTextoAtivo,
              ]}
            >
              Músicas
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.atual}>
          <Text style={styles.rotulo}>
            Som selecionado
          </Text>

          <View style={styles.atualLinha}>
            <Ionicons
              name="musical-note"
              size={27}
              color="#9DDCFA"
            />

            <Text
              style={styles.atualNome}
              numberOfLines={2}
            >
              {selecionado.nome}
            </Text>

            <Ionicons
              name="checkmark-circle"
              size={23}
              color="#86EFAC"
            />
          </View>
        </View>

        {erro !== "" && (
          <Text style={styles.erro}>
            {erro}
          </Text>
        )}

        <ScrollView
          style={styles.lista}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.listaConteudo,
            {
              paddingBottom: insets.bottom + 20,
            },
          ]}
        >
          {aba === "sons" ? (
            <>
              <Text style={styles.secao}>
                Sons do dispositivo
              </Text>

              {renderizarSom(SOM_PADRAO)}

              {renderizarSom({
                nome: "Silencioso",
                uri: "",
                tipo: "silencioso",
              })}

              {carregando ? (
                <ActivityIndicator
                  size="large"
                  color="#9DDCFA"
                  style={styles.carregando}
                />
              ) : (
                toques.map((toque) =>
                  renderizarSom({
                    nome: toque.nome,
                    uri: toque.uri,
                    tipo: "sistema",
                  }),
                )
              )}
            </>
          ) : (
            <>
              <TouchableOpacity
                style={styles.adicionar}
                onPress={adicionarMusica}
              >
                <Ionicons
                  name="add-circle-outline"
                  size={28}
                  color="#9DDCFA"
                />

                <Text style={styles.adicionarTexto}>
                  Adicionar música
                </Text>
              </TouchableOpacity>

              <Text style={styles.secao}>
                Minhas músicas
              </Text>

              {musicas.length === 0 ? (
                <View style={styles.vazio}>
                  <Ionicons
                    name="musical-notes-outline"
                    size={60}
                    color="#9DDCFA"
                  />

                  <Text style={styles.vazioTexto}>
                    Nenhuma música adicionada.
                  </Text>
                </View>
              ) : (
                musicas.map(renderizarSom)
              )}
            </>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const relevo = {
  backgroundColor: "rgba(42,46,54,0.95)",
  borderWidth: 1.5,
  borderTopColor: "rgba(255,255,255,0.30)",
  borderLeftColor: "rgba(255,255,255,0.18)",
  borderRightColor: "rgba(0,0,0,0.45)",
  borderBottomColor: "rgba(0,0,0,0.65)",
  borderBottomWidth: 4,
  elevation: 4,
  shadowColor: "#000000",
};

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
    paddingBottom: 18,
  },

  botaoIcone: {
    ...relevo,
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },

  titulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 21,
    color: "#FFFFFF",
  },

  espaco: {
    width: 44,
  },

  abas: {
    ...relevo,
    flexDirection: "row",
    marginHorizontal: 16,
    padding: 5,
    borderRadius: 20,
    gap: 6,
  },

  aba: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 15,
  },

  abaAtiva: {
    backgroundColor: "#9DDCFA",
  },

  abaTexto: {
    fontFamily: "Poppins_500Medium",
    fontSize: 14,
    color: "#D1D5DB",
  },

  abaTextoAtivo: {
    color: "#17212B",
  },

  atual: {
    ...relevo,
    borderRadius: 22,
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 16,
    padding: 16,
  },

  rotulo: {
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    color: "#9CA3AF",
    marginBottom: 10,
  },

  atualLinha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  atualNome: {
    flex: 1,
    fontFamily: "Poppins_600SemiBold",
    fontSize: 16,
    color: "#FFFFFF",
  },

  lista: {
    flex: 1,
  },

  listaConteudo: {
    paddingHorizontal: 16,
    paddingTop: 2,
    gap: 10,
  },

  secao: {
    fontFamily: "Poppins_500Medium",
    fontSize: 13,
    color: "#D1D5DB",
    marginBottom: 3,
  },

  card: {
    ...relevo,
    minHeight: 70,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  cardSelecionado: {
    borderTopColor: "#9DDCFA",
    borderLeftColor: "#9DDCFA",
  },

  informacoes: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  nome: {
    flex: 1,
    fontFamily: "Poppins_500Medium",
    fontSize: 14,
    color: "#FFFFFF",
  },

  botaoPlay: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: "rgba(157,220,250,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },

  adicionar: {
    ...relevo,
    minHeight: 75,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    marginBottom: 8,
  },

  adicionarTexto: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 15,
    color: "#9DDCFA",
  },

  vazio: {
    alignItems: "center",
    paddingVertical: 50,
    gap: 16,
  },

  vazioTexto: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: "#D1D5DB",
  },

  carregando: {
    marginVertical: 24,
  },

  erro: {
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    color: "#F87171",
    textAlign: "center",
    marginHorizontal: 16,
    marginBottom: 12,
  },
});