package expo.modules.alarmengine

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.util.Log
import org.json.JSONObject
import org.json.JSONArray
import java.util.Calendar

object AlarmScheduler {

    private const val PREFS = "relogioplus_alarmes"

    private fun preferencias(context: Context) =
        context.getSharedPreferences(
            PREFS,
            Context.MODE_PRIVATE
        )

    fun podeAgendar(context: Context): Boolean {

        val manager = context.getSystemService(
            Context.ALARM_SERVICE
        ) as AlarmManager

        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {

            manager.canScheduleExactAlarms()

        } else {

            true
        }
    }

    fun estaAgendado(
        context: Context,
        id: String
    ): Boolean {

        return buscar(context, id)
            ?.optBoolean("ativo", false) == true
    }

    fun proximoHorario(alarme: JSONObject): Long {

        val horario = alarme.getString("hora").split(":")

        val hora = horario[0].toInt()
        val minuto = horario[1].toInt()

        require(hora in 0..23 && minuto in 0..59)

        val dias = alarme.optJSONArray("dias")

        val selecionados = mutableSetOf<Int>()

        if (dias != null) {

            for (i in 0 until dias.length()) {

                selecionados.add(dias.getInt(i))
            }
        }

        val agora = Calendar.getInstance()

        for (deslocamento in 0..7) {

            val candidato = agora.clone() as Calendar

            candidato.add(
                Calendar.DAY_OF_YEAR,
                deslocamento
            )

            candidato.set(Calendar.HOUR_OF_DAY, hora)
            candidato.set(Calendar.MINUTE, minuto)
            candidato.set(Calendar.SECOND, 0)
            candidato.set(Calendar.MILLISECOND, 0)

            val diaSemana =
                candidato.get(Calendar.DAY_OF_WEEK) - 1

            val diaValido =
                selecionados.isEmpty() ||
                selecionados.contains(diaSemana)

            if (
                diaValido &&
                candidato.timeInMillis > agora.timeInMillis
            ) {

                return candidato.timeInMillis
            }
        }

        throw IllegalStateException(
            "Não foi possível calcular o próximo alarme"
        )
    }

    private fun criarIntent(
        context: Context,
        id: String,
        flags: Int
    ): PendingIntent? {

        val intent = Intent(
            context,
            AlarmReceiver::class.java
        ).apply {

            action = "expo.modules.alarmengine.DISPARAR"

            data = Uri.Builder()
                .scheme("relogioplus")
                .authority("alarme")
                .appendPath(id)
                .build()

            putExtra("id", id)
        }

        return PendingIntent.getBroadcast(
            context,
            0,
            intent,
            flags or PendingIntent.FLAG_IMMUTABLE
        )
    }

    fun agendar(
        context: Context,
        alarme: JSONObject
    ): Long {

        val id = alarme.getString("id")

        if (!alarme.optBoolean("ativo", true)) {

            cancelar(context, id)

            return 0L
        }

        if (!podeAgendar(context)) {

            throw SecurityException(
                "Permissão de alarmes exatos não concedida"
            )
        }

        val horario = proximoHorario(alarme)

        programar(context, alarme, horario)

        return horario
    }

    private fun programar(
        context: Context,
        alarme: JSONObject,
        horario: Long
    ) {

        val id = alarme.getString("id")

        val manager = context.getSystemService(
            Context.ALARM_SERVICE
        ) as AlarmManager

        val disparo = criarIntent(
            context,
            id,
            PendingIntent.FLAG_UPDATE_CURRENT
        ) ?: throw IllegalStateException(
            "Não foi possível criar o alarme"
        )

        val abrirApp = context.packageManager
            .getLaunchIntentForPackage(
                context.packageName
            ) ?: throw IllegalStateException(
                "Aplicativo indisponível"
            )

        val abrirPending = PendingIntent.getActivity(
            context,
            0,
            abrirApp,
            PendingIntent.FLAG_UPDATE_CURRENT or
                PendingIntent.FLAG_IMMUTABLE
        )

        val registro = JSONObject(
            alarme.toString()
        )

        registro.put(
            "horarioProgramado",
            horario
        )

        val anterior = preferencias(context)
            .getString(id, null)

        preferencias(context)
            .edit()
            .putString(id, registro.toString())
            .commit()

        try {

            manager.setAlarmClock(
                AlarmManager.AlarmClockInfo(
                    horario,
                    abrirPending
                ),
                disparo
            )

        } catch (erro: Exception) {

            val editor = preferencias(context).edit()

            if (anterior == null) {

                editor.remove(id)

            } else {

                editor.putString(id, anterior)
            }

            editor.commit()

            throw erro
        }
    }

    fun cancelar(
        context: Context,
        id: String
    ) {

        val manager = context.getSystemService(
            Context.ALARM_SERVICE
        ) as AlarmManager

        val pending = criarIntent(
            context,
            id,
            PendingIntent.FLAG_NO_CREATE
        )

        if (pending != null) {

            manager.cancel(pending)

            pending.cancel()
        }

        preferencias(context)
            .edit()
            .remove(id)
            .commit()
    }

    fun buscar(
        context: Context,
        id: String
    ): JSONObject? {

        val dados = preferencias(context)
            .getString(id, null)
            ?: return null

        return JSONObject(dados)
    }

    fun aposDisparo(
        context: Context,
        alarme: JSONObject
    ) {

        val id = alarme.getString("id")

        val dias = alarme.optJSONArray("dias")

        if (
            !alarme.optBoolean("soneca", false) &&
            dias != null &&
            dias.length() > 0
        ) {

            agendar(context, alarme)

        } else {

            cancelar(context, id)
        }
    }

    fun agendarSoneca(
        context: Context,
        alarme: JSONObject,
        minutos: Int
    ): Long {

        require(minutos > 0)

        if (!podeAgendar(context)) {

            throw SecurityException(
                "Permissão de alarmes exatos não concedida"
            )
        }

        val idOriginal = alarme.optString(
            "idOriginal",
            alarme.getString("id")
        )

        val copia = JSONObject(
            alarme.toString()
        )

        copia.put("id", "${idOriginal}_soneca")

        copia.put("idOriginal", idOriginal)

        copia.put("soneca", true)

        copia.put("dias", JSONArray())

        copia.put("ativo", true)

        val horario =
            System.currentTimeMillis() +
            minutos * 60_000L

        programar(
            context,
            copia,
            horario
        )

        return horario
    }

    fun restaurar(context: Context) {

        if (!podeAgendar(context)) {

            return
        }

        val registros = preferencias(context).all

        for ((id, valor) in registros) {

            try {

                if (valor !is String) {

                    continue
                }

                val alarme = JSONObject(valor)

                if (!alarme.optBoolean("ativo", true)) {

                    cancelar(context, id)

                    continue
                }

                val horario = alarme.optLong(
                    "horarioProgramado",
                    0L
                )

                val agora = System.currentTimeMillis()

                val dias = alarme.optJSONArray("dias")

                val repetitivo =
                    dias != null && dias.length() > 0

                val soneca = alarme.optBoolean(
                    "soneca",
                    false
                )

                if (soneca || !repetitivo) {

                    if (horario > agora) {

                        programar(
                            context,
                            alarme,
                            horario
                        )

                    } else {

                        cancelar(context, id)
                    }

                } else {

                    agendar(context, alarme)
                }

            } catch (erro: Exception) {

                Log.e(
                    "AlarmScheduler",
                    "Erro ao restaurar alarme",
                    erro
                )
            }
        }
    }
}