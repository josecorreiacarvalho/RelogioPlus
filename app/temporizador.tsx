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
  Vibration,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const temposRapidos = [1, 5, 10, 15, 30, 60];

function formatar(numero: number) {
  return String(numero).padStart(2, "0");
}

export default function TemporizadorScreen() {
  const insets = useSafeAreaInsets();

  const [horas, setHoras] = useState(0);
  const [minutos, setMinutos] = useState(5);
  const [segundos, setSegundos] = useState(0);

  const [restante, setRestante] = useState(300);
  const [ativo, setAtivo] = useState(false);
  const [iniciado, setIniciado] = useState(false);

  const fim = useRef(0);
  const restanteMs = useRef(300000);

  useEffect(() => {
    if (!ativo) return;

    const intervalo = setInterval(() => {
      const diferenca = Math.max(0, fim.current - Date.now());

      restanteMs.current = diferenca;
      setRestante(Math.ceil(diferenca / 1000));

      if (diferenca <= 0) {
        clearInterval(intervalo);
        setAtivo(false);
        setIniciado(false);

        Vibration.vibrate([0, 500, 300, 500, 300, 1000]);

        Alert.alert("Temporizador", "O tempo terminou!", [
          {
            text: "OK",
            onPress: () => Vibration.cancel(),
          },
        ]);
      }
    }, 100);

    return () => clearInterval(intervalo);
  }, [ativo]);

  useEffect(() => {
    return () => Vibration.cancel();
  }, []);

  function ajustarTempo(
    campo: "horas" | "minutos" | "segundos",
    valor: number,
  ) {
    if (iniciado) return;

    let h = horas;
    let m = minutos;
    let s = segundos;

    if (campo === "horas") {
      h = (horas + valor + 100) % 100;
    }

    if (campo === "minutos") {
      m = (minutos + valor + 60) % 60;
    }

    if (campo === "segundos") {
      s = (segundos + valor + 60) % 60;
    }

    setHoras(h);
    setMinutos(m);
    setSegundos(s);

    const total = h * 3600 + m * 60 + s;

    setRestante(total);
    restanteMs.current = total * 1000;
  }

  function selecionarTempo(valor: number) {
    if (iniciado) return;

    setHoras(Math.floor(valor / 60));
    setMinutos(valor % 60);
    setSegundos(0);

    setRestante(valor * 60);
    restanteMs.current = valor * 60000;
  }

  function iniciarPausar() {
    if (ativo) {
      restanteMs.current = Math.max(0, fim.current - Date.now());

      setRestante(Math.ceil(restanteMs.current / 1000));
      setAtivo(false);
      return;
    }

    if (!iniciado) {
      const total = horas * 3600 + minutos * 60 + segundos;

      if (total <= 0) return;

      restanteMs.current = total * 1000;
      setRestante(total);
    }

    if (restanteMs.current <= 0) return;

    fim.current = Date.now() + restanteMs.current;

    setIniciado(true);
    setAtivo(true);
  }

  function zerar() {
    setAtivo(false);
    setIniciado(false);

    setHoras(0);
    setMinutos(0);
    setSegundos(0);
    setRestante(0);

    fim.current = 0;
    restanteMs.current = 0;

    Vibration.cancel();
  }

  function reiniciar() {
    setAtivo(false);
    setIniciado(false);

    const total = horas * 3600 + minutos * 60 + segundos;

    setRestante(total);
    restanteMs.current = total * 1000;

    Vibration.cancel();
  }

  const horasRestantes = Math.floor(restante / 3600);
  const minutosRestantes = Math.floor((restante % 3600) / 60);
  const segundosRestantes = restante % 60;

  function seletor(
    campo: "horas" | "minutos" | "segundos",
    valor: number,
    legenda: string,
  ) {
    return (
      <View style={styles.seletor}>
        <TouchableOpacity
          style={styles.seta}
          onPress={() => ajustarTempo(campo, 1)}
          disabled={iniciado}
          activeOpacity={0.7}
        >
          <Ionicons
            name="chevron-up"
            size={26}
            color={iniciado ? "#64748B" : "#9DDCFA"}
          />
        </TouchableOpacity>

        <Text style={styles.numero}>{formatar(valor)}</Text>

        <TouchableOpacity
          style={styles.seta}
          onPress={() => ajustarTempo(campo, -1)}
          disabled={iniciado}
          activeOpacity={0.7}
        >
          <Ionicons
            name="chevron-down"
            size={26}
            color={iniciado ? "#64748B" : "#9DDCFA"}
          />
        </TouchableOpacity>

        <Text style={styles.legenda}>{legenda}</Text>
      </View>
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
          style={styles.botaoVoltar}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={25} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.titulo}>Temporizador</Text>

        <View style={{ width: 44 }} />
      </View>

      <View style={styles.conteudo}>
        <View style={styles.cardRelogio}>
          <Ionicons name="hourglass-outline" size={45} color="#9DDCFA" />

          {iniciado ? (
            <View style={styles.contagem}>
              <Text style={styles.tempo}>
                {formatar(horasRestantes)}:{formatar(minutosRestantes)}:
                {formatar(segundosRestantes)}
              </Text>

              <Text style={styles.descricao}>
                {ativo ? "Tempo restante" : "Temporizador pausado"}
              </Text>
            </View>
          ) : (
            <View style={styles.seletores}>
              {seletor("horas", horas, "Horas")}

              <Text style={styles.separador}>:</Text>

              {seletor("minutos", minutos, "Minutos")}

              <Text style={styles.separador}>:</Text>

              {seletor("segundos", segundos, "Segundos")}
            </View>
          )}
        </View>

        <View style={styles.controles}>
          <TouchableOpacity
            style={styles.botao}
            onPress={zerar}
            activeOpacity={0.75}
          >
            <Ionicons name="close-circle-outline" size={28} color="#FFFFFF" />

            <Text style={styles.botaoTexto}>Zerar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.botaoPrincipal}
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
            style={styles.botao}
            onPress={reiniciar}
            activeOpacity={0.75}
          >
            <Ionicons name="refresh-outline" size={28} color="#FFFFFF" />

            <Text style={styles.botaoTexto}>Reiniciar</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.areaRapidos}>
          <Text style={styles.rapidosTitulo}>Tempos rápidos</Text>

          <ScrollView
            style={styles.rolagem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.grade,
              { paddingBottom: insets.bottom + 24 },
            ]}
          >
            {temposRapidos.map((valor) => (
              <TouchableOpacity
                key={valor}
                style={[styles.cardRapido, iniciado && { opacity: 0.45 }]}
                onPress={() => selecionarTempo(valor)}
                disabled={iniciado}
                activeOpacity={0.75}
              >
                <Ionicons name="timer-outline" size={27} color="#9DDCFA" />

                <Text style={styles.rapidoNumero}>
                  {valor === 60 ? "1 hora" : `${valor} min`}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </ImageBackground>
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
    ...relevo,
    minHeight: 217,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
  },

  seletores: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 5,
  },

  seletor: {
    width: 80,
    alignItems: "center",
    justifyContent: "center",
  },

  seta: {
    width: 55,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
  },

  numero: {
    fontFamily: "Poppins_500Medium",
    fontSize: 36,
    color: "#9DDCFA",
    fontVariant: ["tabular-nums"],
    includeFontPadding: false,
  },

  separador: {
    fontFamily: "Poppins_500Medium",
    fontSize: 30,
    color: "#9DDCFA",
    marginTop: -20,
  },

  legenda: {
    fontFamily: "Poppins_400Regular",
    fontSize: 11,
    color: "#D1D5DB",
    marginTop: 2,
  },

  contagem: {
    alignItems: "center",
    marginTop: 18,
  },

  tempo: {
    fontFamily: "Poppins_500Medium",
    fontSize: 42,
    color: "#9DDCFA",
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
    ...relevo,
    width: 78,
    height: 78,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },

  botaoPrincipal: {
    ...relevo,
    width: 88,
    height: 88,
    borderRadius: 26,
    backgroundColor: "#2A2E36",
    alignItems: "center",
    justifyContent: "center",
  },

  botaoTexto: {
    fontFamily: "Poppins_500Medium",
    fontSize: 11,
    color: "#FFFFFF",
    marginTop: 4,
  },

  areaRapidos: {
    flex: 1,
    minHeight: 0,
    gap: 8,
  },

  rapidosTitulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 16,
    color: "#FFFFFF",
  },

  rolagem: {
    flex: 1,
  },

  grade: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
    paddingHorizontal: 2,
    paddingTop: 2,
  },

  cardRapido: {
    ...relevo,
    width: "48%",
    minHeight: 78,
    borderRadius: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  rapidoNumero: {
    fontFamily: "Poppins_500Medium",
    fontSize: 15,
    color: "#FFFFFF",
  },
});
