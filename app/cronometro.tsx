import { useEffect, useRef, useState } from "react";
import { router } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

function formatarTempo(ms: number) {
  const horas = Math.floor(ms / 3600000);
  const minutos = Math.floor((ms / 60000) % 60);
  const segundos = Math.floor((ms / 1000) % 60);
  const centesimos = Math.floor((ms % 1000) / 10);

  return {
    principal: [horas, minutos, segundos]
      .map((n) => String(n).padStart(2, "0"))
      .join(":"),
    centesimos: String(centesimos).padStart(2, "0"),
  };
}

export default function CronometroScreen() {
  const insets = useSafeAreaInsets();

  const [tempo, setTempo] = useState(0);
  const [ativo, setAtivo] = useState(false);
  const [voltas, setVoltas] = useState<number[]>([]);

  const inicio = useRef(0);
  const acumulado = useRef(0);

  useEffect(() => {
    if (!ativo) return;

    const intervalo = setInterval(() => {
      setTempo(acumulado.current + Date.now() - inicio.current);
    }, 30);

    return () => clearInterval(intervalo);
  }, [ativo]);

  function iniciarPausar() {
    if (ativo) {
      acumulado.current += Date.now() - inicio.current;
      setTempo(acumulado.current);
      setAtivo(false);
    } else {
      inicio.current = Date.now();
      setAtivo(true);
    }
  }

  function zerar() {
    setAtivo(false);
    setTempo(0);
    setVoltas([]);
    acumulado.current = 0;
    inicio.current = 0;
  }

  function registrarVolta() {
    if (!ativo) return;

    const atual = acumulado.current + Date.now() - inicio.current;

    setVoltas((anteriores) => [...anteriores, atual]);
  }

  const horario = formatarTempo(tempo);

  return (
    <ImageBackground
      source={require("../assets/images/relogioplus-fundo.png")}
      style={styles.fundo}
      resizeMode="cover"
    >
      <View style={[styles.cabecalho, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity
          style={styles.botaoVoltar}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={25} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.titulo}>Cronômetro</Text>

        <View style={{ width: 44 }} />
      </View>

      <View style={styles.conteudo}>
        <View style={styles.cardRelogio}>
          <Ionicons name="stopwatch-outline" size={65} color="#9DDCFA" />

          <View style={styles.tempoLinha}>
            <Text style={styles.tempo}>{horario.principal}</Text>

            <Text style={styles.centesimos}>{horario.centesimos}</Text>
          </View>

          <Text style={styles.descricao}>Horas, minutos e segundos</Text>
        </View>

        <View style={styles.controles}>
          <TouchableOpacity
            style={styles.botao}
            onPress={zerar}
            activeOpacity={0.75}
          >
            <Ionicons name="refresh-outline" size={28} color="#FFFFFF" />

            <Text style={styles.botaoTexto}>Zerar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.botaoPrincipal, ativo && styles.botaoPausar]}
            onPress={iniciarPausar}
            activeOpacity={0.75}
          >
            <Ionicons
              name={ativo ? "pause" : "play"}
              size={38}
              color="#9DDCFA"
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.botao, !ativo && { opacity: 0.45 }]}
            onPress={registrarVolta}
            disabled={!ativo}
            activeOpacity={0.75}
          >
            <Ionicons name="flag-outline" size={28} color="#FFFFFF" />

            <Text style={styles.botaoTexto}>Volta</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.cardVoltas}>
          <Text style={styles.voltasTitulo}>Voltas registradas</Text>

          <ScrollView
            style={styles.rolagemVoltas}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.listaVoltas,
              { paddingBottom: insets.bottom + 24 },
            ]}
          >
            {voltas.length === 0 ? (
              <Text style={styles.vazio}>Nenhuma volta registrada.</Text>
            ) : (
              [...voltas].reverse().map((total, index) => {
                const posicao = voltas.length - 1 - index;
                const anterior = posicao > 0 ? voltas[posicao - 1] : 0;

                const volta = formatarTempo(total - anterior);

                return (
                  <View key={posicao} style={styles.volta}>
                    <Text style={styles.voltaNumero}>Volta {posicao + 1}</Text>

                    <Text style={styles.voltaTempo}>
                      {volta.principal}.{volta.centesimos}
                    </Text>
                  </View>
                );
              })
            )}
          </ScrollView>
        </View>
      </View>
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
    paddingBottom: 24,
  },

  botaoVoltar: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: "rgba(42,46,54,0.95)",
    alignItems: "center",
    justifyContent: "center",
  },

  titulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 23,
    color: "#FFFFFF",
  },

  conteudo: {
    flex: 1,
    paddingHorizontal: 16,
    gap: 22,
  },

  cardRelogio: {
    minHeight: 217,
    borderRadius: 24,
    backgroundColor: "rgba(42,46,54,0.95)",

    borderWidth: 1.5,
    borderTopColor: "rgba(255,255,255,0.30)",
    borderLeftColor: "rgba(255,255,255,0.18)",
    borderRightColor: "rgba(0,0,0,0.45)",
    borderBottomColor: "rgba(0,0,0,0.65)",
    borderBottomWidth: 4,

    elevation: 4,
    shadowColor: "#000000",

    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },

  tempoLinha: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "center",
    marginTop: 18,
  },

  tempo: {
    fontFamily: "Poppins_500Medium",
    fontSize: 36,
    color: "#9DDCFA",
    fontVariant: ["tabular-nums"],
    includeFontPadding: false,
  },

  centesimos: {
    fontFamily: "Poppins_400Regular",
    fontSize: 20,
    color: "#9DDCFA",
    marginLeft: 8,
    fontVariant: ["tabular-nums"],
    includeFontPadding: false,
  },

  descricao: {
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    color: "#D1D5DB",
    marginTop: 8,
  },

  controles: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-evenly",
    paddingVertical: 8,
  },

  botao: {
    width: 78,
    height: 78,
    borderRadius: 22,
    backgroundColor: "rgba(42,46,54,0.95)",

    borderWidth: 1.5,
    borderTopColor: "rgba(255,255,255,0.30)",
    borderLeftColor: "rgba(255,255,255,0.18)",
    borderRightColor: "rgba(0,0,0,0.45)",
    borderBottomColor: "rgba(0,0,0,0.65)",
    borderBottomWidth: 4,

    elevation: 4,
    alignItems: "center",
    justifyContent: "center",
  },

  botaoTexto: {
    fontFamily: "Poppins_500Medium",
    fontSize: 11,
    color: "#FFFFFF",
    marginTop: 4,
  },

  botaoPrincipal: {
    width: 88,
    height: 88,
    borderRadius: 26,
    backgroundColor: "#2A2E36",

    borderWidth: 1.5,
    borderTopColor: "rgba(255,255,255,0.30)",
    borderLeftColor: "rgba(255,255,255,0.18)",
    borderRightColor: "rgba(0,0,0,0.45)",
    borderBottomColor: "rgba(0,0,0,0.65)",
    borderBottomWidth: 4,

    elevation: 4,
    alignItems: "center",
    justifyContent: "center",
  },

  botaoPausar: {
    backgroundColor: "#2A2E36",
  },

  cardVoltas: {
    flex: 1,
    minHeight: 0,
    gap: 10,
  },

  voltasTitulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 16,
    color: "#FFFFFF",
    marginBottom: 0,
  },

  rolagemVoltas: {
    flex: 1,
  },

  listaVoltas: {
    gap: 10,
    paddingTop: 2,
    paddingHorizontal: 2,
  },

  vazio: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: "#9CA3AF",
    textAlign: "center",
    paddingVertical: 18,
  },

  volta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    minHeight: 58,
    paddingHorizontal: 18,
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

  voltaNumero: {
    fontFamily: "Poppins_500Medium",
    fontSize: 13,
    color: "#FFFFFF",
  },

  voltaTempo: {
    fontFamily: "Poppins_500Medium",
    fontSize: 14,
    color: "#9DDCFA",
    fontVariant: ["tabular-nums"],
  },
});
