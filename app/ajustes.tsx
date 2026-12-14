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

export default function AjustesScreen() {
  const insets = useSafeAreaInsets();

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

        <Text style={styles.titulo}>Ajustes</Text>

        <View style={styles.espaco} />
      </View>
      <View style={styles.conteudo}>
        <View style={styles.cardApp}>
          <Image
            source={require("../assets/images/relogioplus-logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />

          <Text style={styles.nomeApp}>RelógioPlus</Text>

          <Text style={styles.versao}>Versão 1.0.0</Text>

          <Text style={styles.descricao}>Seu tempo, sempre sob controle.</Text>
        </View>

        <Text style={styles.secao}>Sobre o aplicativo</Text>

        <View style={styles.card}>
          <Ionicons
            name="information-circle-outline"
            size={30}
            color="#9DDCFA"
          />

          <View style={styles.info}>
            <Text style={styles.cardTitulo}>RelógioPlus</Text>

            <Text style={styles.cardDescricao}>
              Alarmes, cronômetro, temporizador e relógio mundial em um só
              lugar.
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Ionicons name="phone-portrait-outline" size={30} color="#9DDCFA" />

          <View style={styles.info}>
            <Text style={styles.cardTitulo}>Plataforma</Text>

            <Text style={styles.cardDescricao}>Android</Text>
          </View>
        </View>

        <Text style={styles.secao}>Desenvolvido por</Text>

        <View style={styles.cardDesenvolvedor}>
          <Image
            source={require("../assets/images/foto-jose.png")}
            style={styles.foto}
            resizeMode="cover"
          />

          <View style={styles.dadosDesenvolvedor}>
            <Text style={styles.nomeDesenvolvedor}>José C Carvalho</Text>

            <Text style={styles.cardDescricao}>Desenvolvedor</Text>

            <Image
              source={require("../assets/images/rubrica-dark.png")}
              style={styles.rubrica}
              resizeMode="contain"
            />
          </View>
        </View>

        <Text style={styles.rodape}>
          © {new Date().getFullYear()} RelógioPlus
        </Text>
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
    paddingBottom: 4,
  },

  botaoVoltar: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: "rgba(42,46,54,0.95)",
    alignItems: "center",
    justifyContent: "center",
  },

  espaco: {
    width: 44,
  },

  titulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 21,
    color: "#FFFFFF",
  },

  conteudo: {
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 12,
  },

  cardApp: {
    ...relevo,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 18,
    paddingHorizontal: 16,
  },

  logo: {
    width: 105,
    height: 105,
  },

  nomeApp: {
    fontFamily: "Poppins_700Bold",
    fontSize: 26,
    color: "#FFFFFF",
    marginTop: 4,
  },

  versao: {
    fontFamily: "Poppins_500Medium",
    fontSize: 13,
    color: "#9DDCFA",
    marginTop: 2,
  },

  descricao: {
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    color: "#D1D5DB",
    textAlign: "center",
    marginTop: 8,
  },

  secao: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 16,
    color: "#FFFFFF",
    marginTop: 6,
  },

  card: {
    ...relevo,
    minHeight: 80,
    borderRadius: 18,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 14,
  },

  info: {
    flex: 1,
  },

  cardTitulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 14,
    color: "#FFFFFF",
  },

  cardDescricao: {
    fontFamily: "Poppins_400Regular",
    fontSize: 11,
    color: "#D1D5DB",
    marginTop: 3,
  },

  cardDesenvolvedor: {
    ...relevo,
    minHeight: 125,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 16,
  },

  foto: {
    width: 115,
    height: 135,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
  },

  dadosDesenvolvedor: {
    flex: 1,
    justifyContent: "center",
  },

  nomeDesenvolvedor: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 15,
    color: "#FFFFFF",
  },

  rubrica: {
    width: 140,
    height: 45,
    marginTop: 4,
  },

  rodape: {
    fontFamily: "Poppins_400Regular",
    fontSize: 11,
    color: "#9CA3AF",
    textAlign: "center",
    marginTop: 6,
  },
});
