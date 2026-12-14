import { router } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ImageBackground,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useEffect, useState } from "react";

const cards = [
  {
    titulo: "Alarmes",
    descricao: "Gerencie seus alarmes",
    icone: "alarm-outline",
    rota: "/alarmes",
  },
  {
    titulo: "Cronômetro",
    descricao: "Meça o seu tempo",
    icone: "stopwatch-outline",
    rota: "/cronometro",
  },
  {
    titulo: "Temporizador",
    descricao: "Contagem regressiva",
    icone: "hourglass-outline",
    rota: "/temporizador",
  },
  {
    titulo: "Relógio Mundial",
    descricao: "Veja a hora em outras cidades",
    icone: "globe-outline",
    rota: "/mundial",
  },
] as const;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [agora, setAgora] = useState(new Date());

  useEffect(() => {
    const intervalo = setInterval(() => {
      setAgora(new Date());
    }, 1000);

    return () => clearInterval(intervalo);
  }, []);

  const horas = String(agora.getHours()).padStart(2, "0");
  const minutos = String(agora.getMinutes()).padStart(2, "0");
  const segundos = String(agora.getSeconds()).padStart(2, "0");

  const diaSemana = agora.toLocaleDateString("pt-BR", {
    weekday: "long",
  });

  const data = agora.toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <ImageBackground
      source={require("../assets/images/relogioplus-fundo.png")}
      style={styles.fundo}
      resizeMode="cover"
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.conteudo,
          {
            paddingTop: insets.top + 16,
            paddingBottom: insets.bottom + 20,
          },
        ]}
      >
        <TouchableOpacity
          style={styles.ajustes}
          activeOpacity={0.7}
          onPress={() => router.push("/ajustes")}
        >
          <Ionicons name="settings-outline" size={25} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.cabecalho}>
          <Image
            source={require("../assets/images/relogioplus-logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />

          <Text style={styles.titulo}>
            Relógio
            <Text style={styles.tituloDestaque}>Plus</Text>
          </Text>

          <Text style={styles.subtitulo}>
            Alarmes, cronômetro, temporizador e muito mais.
          </Text>
        </View>

        <View style={styles.grade}>
          {cards.map((card) => (
            <TouchableOpacity
              key={card.rota}
              style={styles.card}
              activeOpacity={0.75}
              onPress={() => router.push(card.rota)}
            >
              <Ionicons name={card.icone} size={48} color="#9DDCFA" />

              <Text style={styles.cardTitulo}>{card.titulo}</Text>

              <Text style={styles.cardDescricao}>{card.descricao}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.relogioDigital}>
          <View style={styles.relogioLinha}>
            <Text style={styles.relogioHora}>
              {horas}:{minutos}
            </Text>

            <Text style={styles.relogioSegundos}>{segundos}</Text>
          </View>

          <Text style={styles.relogioDia}>{diaSemana}</Text>

          <Text style={styles.relogioData}>{data}</Text>
        </View>
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  fundo: {
    flex: 1,
    backgroundColor: "#24262B",
  },

  conteudo: {
    flexGrow: 1,
    paddingHorizontal: 16,
  },

  ajustes: {
    alignSelf: "flex-end",
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },

  cabecalho: {
    alignItems: "center",
    marginTop: 4,
    marginBottom: 30,
  },

  logo: {
    width: 125,
    height: 125,
  },

  titulo: {
    fontFamily: "Poppins_700Bold",
    fontSize: 34,
    color: "#FFFFFF",
    textAlign: "center",
  },

  tituloDestaque: {
    color: "#9DDCFA",
  },

  subtitulo: {
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    color: "#D1D5DB",
    textAlign: "center",
    marginTop: 4,
  },

  grade: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 14,
  },

  card: {
    width: "48%",
    minHeight: 160,
    borderRadius: 22,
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
    paddingHorizontal: 8,
    paddingVertical: 18,
  },

  cardTitulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 15,
    color: "#FFFFFF",
    textAlign: "center",
    marginTop: 12,
  },

  cardDescricao: {
    fontFamily: "Poppins_400Regular",
    fontSize: 11,
    color: "#D1D5DB",
    textAlign: "center",
    marginTop: 4,
  },

  relogioDigital: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 28,
    marginBottom: 16,
  },

  relogioLinha: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "center",
  },

  relogioHora: {
    fontFamily: "Poppins_500Medium",
    fontSize: 46,
    color: "#9DDCFA",
    letterSpacing: 2,
    fontVariant: ["tabular-nums"],
    includeFontPadding: false,
  },

  relogioSegundos: {
    fontFamily: "Poppins_400Regular",
    fontSize: 23,
    color: "#9DDCFA",
    marginLeft: 8,
    fontVariant: ["tabular-nums"],
    includeFontPadding: false,
  },

  relogioDia: {
    fontFamily: "Poppins_500Medium",
    fontSize: 17,
    color: "#FFFFFF",
    textTransform: "capitalize",
    marginTop: 4,
  },

  relogioData: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: "#D1D5DB",
    marginTop: 2,
  },
});
