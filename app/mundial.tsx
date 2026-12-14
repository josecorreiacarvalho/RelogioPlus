import { useEffect, useState } from "react";
import { router } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Cidade = {
  nome: string;
  pais: string;
  fuso: string;
};

const cidades: Cidade[] = [
  {
    nome: "Brasília",
    pais: "Brasil",
    fuso: "America/Sao_Paulo",
  },
  {
    nome: "São Paulo",
    pais: "Brasil",
    fuso: "America/Sao_Paulo",
  },
  {
    nome: "Rio de Janeiro",
    pais: "Brasil",
    fuso: "America/Sao_Paulo",
  },
  {
    nome: "Juiz de Fora",
    pais: "Brasil",
    fuso: "America/Sao_Paulo",
  },
  {
    nome: "Manaus",
    pais: "Brasil",
    fuso: "America/Manaus",
  },
  {
    nome: "Rio Branco",
    pais: "Brasil",
    fuso: "America/Rio_Branco",
  },
  {
    nome: "Lisboa",
    pais: "Portugal",
    fuso: "Europe/Lisbon",
  },
  {
    nome: "Londres",
    pais: "Reino Unido",
    fuso: "Europe/London",
  },
  {
    nome: "Paris",
    pais: "França",
    fuso: "Europe/Paris",
  },
  {
    nome: "Roma",
    pais: "Itália",
    fuso: "Europe/Rome",
  },
  {
    nome: "Madri",
    pais: "Espanha",
    fuso: "Europe/Madrid",
  },
  {
    nome: "Berlim",
    pais: "Alemanha",
    fuso: "Europe/Berlin",
  },
  {
    nome: "Moscou",
    pais: "Rússia",
    fuso: "Europe/Moscow",
  },
  {
    nome: "Nova York",
    pais: "Estados Unidos",
    fuso: "America/New_York",
  },
  {
    nome: "Miami",
    pais: "Estados Unidos",
    fuso: "America/New_York",
  },
  {
    nome: "Chicago",
    pais: "Estados Unidos",
    fuso: "America/Chicago",
  },
  {
    nome: "Los Angeles",
    pais: "Estados Unidos",
    fuso: "America/Los_Angeles",
  },
  {
    nome: "Toronto",
    pais: "Canadá",
    fuso: "America/Toronto",
  },
  {
    nome: "Cidade do México",
    pais: "México",
    fuso: "America/Mexico_City",
  },
  {
    nome: "Buenos Aires",
    pais: "Argentina",
    fuso: "America/Argentina/Buenos_Aires",
  },
  {
    nome: "Santiago",
    pais: "Chile",
    fuso: "America/Santiago",
  },
  {
    nome: "Montevidéu",
    pais: "Uruguai",
    fuso: "America/Montevideo",
  },
  {
    nome: "Bogotá",
    pais: "Colômbia",
    fuso: "America/Bogota",
  },
  {
    nome: "Lima",
    pais: "Peru",
    fuso: "America/Lima",
  },
  {
    nome: "Tóquio",
    pais: "Japão",
    fuso: "Asia/Tokyo",
  },
  {
    nome: "Pequim",
    pais: "China",
    fuso: "Asia/Shanghai",
  },
  {
    nome: "Seul",
    pais: "Coreia do Sul",
    fuso: "Asia/Seoul",
  },
  {
    nome: "Dubai",
    pais: "Emirados Árabes",
    fuso: "Asia/Dubai",
  },
  {
    nome: "Nova Délhi",
    pais: "Índia",
    fuso: "Asia/Kolkata",
  },
  {
    nome: "Bangkok",
    pais: "Tailândia",
    fuso: "Asia/Bangkok",
  },
  {
    nome: "Singapura",
    pais: "Singapura",
    fuso: "Asia/Singapore",
  },
  {
    nome: "Sydney",
    pais: "Austrália",
    fuso: "Australia/Sydney",
  },
  {
    nome: "Auckland",
    pais: "Nova Zelândia",
    fuso: "Pacific/Auckland",
  },
  {
    nome: "Cairo",
    pais: "Egito",
    fuso: "Africa/Cairo",
  },
  {
    nome: "Joanesburgo",
    pais: "África do Sul",
    fuso: "Africa/Johannesburg",
  },
  {
    nome: "Luanda",
    pais: "Angola",
    fuso: "Africa/Luanda",
  },
];

function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function obterHora(data: Date, fuso: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: fuso,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(data);
}

function obterData(data: Date, fuso: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: fuso,
    weekday: "long",
    day: "2-digit",
    month: "long",
  }).format(data);
}

function obterHoraNumerica(data: Date, fuso: string) {
  return Number(
    new Intl.DateTimeFormat("pt-BR", {
      timeZone: fuso,
      hour: "2-digit",
      hourCycle: "h23",
    }).format(data),
  );
}

export default function MundialScreen() {
  const insets = useSafeAreaInsets();

  const [agora, setAgora] = useState(new Date());
  const [selecionadas, setSelecionadas] = useState<Cidade[]>([
    cidades[0],
    cidades[6],
    cidades[13],
    cidades[24],
  ]);

  const [modal, setModal] = useState(false);

  useEffect(() => {
    const intervalo = setInterval(() => {
      setAgora(new Date());
    }, 1000);

    return () => clearInterval(intervalo);
  }, []);

  function adicionar(cidade: Cidade) {
    setSelecionadas((anteriores) => {
      if (anteriores.some((item) => item.nome === cidade.nome)) {
        return anteriores;
      }

      return [...anteriores, cidade];
    });

    setModal(false);
  }

  function remover(nome: string) {
    setSelecionadas((anteriores) =>
      anteriores.filter((cidade) => cidade.nome !== nome),
    );
  }

 function fecharModal() {
  setModal(false);
}

const filtradas = cidades
  .filter(
    (cidade) =>
      !selecionadas.some((item) => item.nome === cidade.nome),
  )
  .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

  const horaLocal = agora.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const segundos = String(agora.getSeconds()).padStart(2, "0");

  const dataLocal = agora.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <ImageBackground
      source={require("../assets/images/relogioplus-fundo.png")}
      style={styles.fundo}
      resizeMode="cover"
    >
      <View style={[styles.cabecalho, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity
          style={styles.botaoCabecalho}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={25} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.titulo}>Relógio Mundial</Text>

        <TouchableOpacity
          style={styles.botaoCabecalho}
          onPress={() => setModal(true)}
        >
          <Ionicons name="add" size={28} color="#9DDCFA" />
        </TouchableOpacity>
      </View>

      <View style={styles.conteudo}>
        <View style={styles.cardLocal}>
          <Ionicons name="globe-outline" size={48} color="#9DDCFA" />

          <Text style={styles.localTitulo}>Horário local</Text>

          <View style={styles.horaLinha}>
            <Text style={styles.horaLocal}>{horaLocal}</Text>

            <Text style={styles.segundos}>{segundos}</Text>
          </View>

          <Text style={styles.dataLocal}>{dataLocal}</Text>
        </View>

        <View style={styles.areaCidades}>
          <Text style={styles.cidadesTitulo}>Minhas cidades</Text>

          <ScrollView
            style={styles.rolagem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.lista,
              { paddingBottom: insets.bottom + 24 },
            ]}
          >
            {selecionadas.length === 0 ? (
              <Text style={styles.vazio}>Nenhuma cidade adicionada.</Text>
            ) : (
              selecionadas.map((cidade) => {
                const hora = obterHoraNumerica(agora, cidade.fuso);

                const dia = hora >= 6 && hora < 18;

                return (
                  <View key={cidade.nome} style={styles.cardCidade}>
                    <Ionicons
                      name={dia ? "sunny-outline" : "moon-outline"}
                      size={29}
                      color={dia ? "#FBBF77" : "#9DDCFA"}
                    />

                    <View style={styles.infoCidade}>
                      <Text style={styles.nomeCidade}>{cidade.nome}</Text>

                      <Text style={styles.pais}>{cidade.pais}</Text>

                      <Text style={styles.dataCidade}>
                        {obterData(agora, cidade.fuso)}
                      </Text>
                    </View>

                    <Text style={styles.horaCidade}>
                      {obterHora(agora, cidade.fuso)}
                    </Text>

                    <TouchableOpacity
                      style={styles.remover}
                      onPress={() => remover(cidade.nome)}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={20}
                        color="#F87171"
                      />
                    </TouchableOpacity>
                  </View>
                );
              })
            )}
          </ScrollView>
        </View>
      </View>

      <Modal
        visible={modal}
        transparent
        animationType="fade"
        onRequestClose={fecharModal}
      >
        <View
          style={[
            styles.modalFundo,
            { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 8 },
          ]}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalCabecalho}>
              <Text style={styles.modalTitulo}>Adicionar cidade</Text>

              <TouchableOpacity onPress={fecharModal}>
                <Ionicons name="close" size={27} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

           <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              style={styles.resultados}
              contentContainerStyle={styles.listaResultados}
            >
              {filtradas.length === 0 ? (
                <Text style={styles.vazio}>Nenhuma cidade encontrada.</Text>
              ) : (
                filtradas.map((cidade) => (
                  <TouchableOpacity
                    key={cidade.nome}
                    style={styles.resultado}
                    onPress={() => adicionar(cidade)}
                  >
                    <View style={styles.infoCidade}>
                      <Text style={styles.nomeCidade}>{cidade.nome}</Text>

                      <Text style={styles.pais}>{cidade.pais}</Text>
                    </View>

                    <Ionicons
                      name="add-circle-outline"
                      size={26}
                      color="#9DDCFA"
                    />
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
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

  botaoCabecalho: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: "rgba(42,46,54,0.95)",
    alignItems: "center",
    justifyContent: "center",
  },

  titulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 21,
    color: "#FFFFFF",
  },

  conteudo: {
    flex: 1,
    paddingHorizontal: 16,
    gap: 20,
  },

  cardLocal: {
    ...relevo,
    minHeight: 217,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },

  localTitulo: {
    fontFamily: "Poppins_500Medium",
    fontSize: 14,
    color: "#FFFFFF",
    marginTop: 8,
  },

  horaLinha: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "center",
    marginTop: 4,
  },

  horaLocal: {
    fontFamily: "Poppins_500Medium",
    fontSize: 46,
    color: "#9DDCFA",
    fontVariant: ["tabular-nums"],
    includeFontPadding: false,
  },

  segundos: {
    fontFamily: "Poppins_400Regular",
    fontSize: 23,
    color: "#9DDCFA",
    marginLeft: 8,
    fontVariant: ["tabular-nums"],
    includeFontPadding: false,
  },

  dataLocal: {
    fontFamily: "Poppins_400Regular",
    fontSize: 12,
    color: "#D1D5DB",
    textTransform: "capitalize",
    textAlign: "center",
    marginTop: 8,
  },

  areaCidades: {
    flex: 1,
    minHeight: 0,
    gap: 8,
  },

  cidadesTitulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 16,
    color: "#FFFFFF",
  },

  rolagem: {
    flex: 1,
  },

  lista: {
    gap: 10,
    paddingHorizontal: 2,
    paddingTop: 2,
  },

  cardCidade: {
    ...relevo,
    minHeight: 88,
    borderRadius: 18,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },

  infoCidade: {
    flex: 1,
  },

  nomeCidade: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 14,
    color: "#FFFFFF",
  },

  pais: {
    fontFamily: "Poppins_400Regular",
    fontSize: 11,
    color: "#D1D5DB",
  },

  dataCidade: {
    fontFamily: "Poppins_400Regular",
    fontSize: 10,
    color: "#9CA3AF",
    textTransform: "capitalize",
    marginTop: 2,
  },

  horaCidade: {
    fontFamily: "Poppins_500Medium",
    fontSize: 25,
    color: "#9DDCFA",
    fontVariant: ["tabular-nums"],
  },

  remover: {
    width: 30,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },

  vazio: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: "#9CA3AF",
    textAlign: "center",
    paddingVertical: 20,
  },

modalFundo: {
  flex: 1,
  backgroundColor: "rgba(0,0,0,0.55)",
  alignItems: "stretch",
  justifyContent: "flex-start",
  paddingHorizontal: 16,
  paddingTop: 0,
},

modalCard: {
  ...relevo,
  flex: 1,
  minHeight: 0,
  borderRadius: 24,
  paddingHorizontal: 16,
  paddingTop: 0,
  paddingBottom: 0,
},

  modalCabecalho: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 5,
  },

  modalTitulo: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 18,
    color: "#FFFFFF",
  },

  campoPesquisa: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#22262D",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: 12,
    minHeight: 52,
    gap: 8,
    marginBottom: 6,
  },

  input: {
    flex: 1,
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: "#FFFFFF",
  },

  resultados: {
    flex: 1,
    marginTop: 0,
  },

  listaResultados: {
    gap: 10,
    paddingHorizontal: 2,
    paddingTop: 0,
    paddingBottom: 4,
  },

  resultado: {
    ...relevo,
    minHeight: 70,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
});
