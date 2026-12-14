package expo.modules.alarmengine

import android.app.NotificationManager
import android.content.Context
import android.content.Intent
import android.media.Ringtone
import android.media.RingtoneManager
import android.media.AudioAttributes
import android.net.Uri
import android.os.Build
import android.provider.Settings
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import org.json.JSONObject

class AlarmEngineModule : Module() {

    private var previa: Ringtone? = null

    private fun contexto(): Context {

        return appContext.reactContext
            ?: throw IllegalStateException(
                "Contexto indisponível"
            )
    }

    override fun definition() = ModuleDefinition {

        Name("AlarmEngine")

        AsyncFunction("listarToques") {

            val manager = RingtoneManager(contexto())

            manager.setType(
                RingtoneManager.TYPE_ALARM
            )

            val toques =
                mutableListOf<Map<String, String>>()

            manager.cursor.use { cursor ->

                while (cursor.moveToNext()) {

                    val titulo = cursor.getString(
                        RingtoneManager.TITLE_COLUMN_INDEX
                    )

                    val uri = manager.getRingtoneUri(
                        cursor.position
                    )

                    toques.add(
                        mapOf(
                            "nome" to titulo,
                            "uri" to uri.toString()
                        )
                    )
                }
            }

            toques.sortedBy { it["nome"] }
        }

        AsyncFunction("toquePadrao") {

            RingtoneManager.getDefaultUri(
                RingtoneManager.TYPE_ALARM
            ).toString()
        }

        AsyncFunction("reproduzirToque") { uri: String ->

            pararPrevia()

            val ringtone = RingtoneManager.getRingtone(
                contexto(),
                Uri.parse(uri)
            ) ?: throw IllegalStateException(
                "Toque indisponível"
            )

            ringtone.audioAttributes =
                AudioAttributes.Builder()

                    .setUsage(
                        AudioAttributes.USAGE_ALARM
                    )

                    .setContentType(
                        AudioAttributes.CONTENT_TYPE_SONIFICATION
                    )

                    .build()

            previa = ringtone

            ringtone.play()

            true
        }

        AsyncFunction("pararToque") {

            pararPrevia()

            true
        }

           AsyncFunction("estaAgendado") { id: String ->

            AlarmScheduler.estaAgendado(
                contexto(),
                id
            )
        }

        AsyncFunction("podeAgendar") {

            AlarmScheduler.podeAgendar(
                contexto()
            )
        }

        AsyncFunction("solicitarPermissaoAlarmes") {

            val context = contexto()

            if (
                Build.VERSION.SDK_INT >=
                Build.VERSION_CODES.S &&
                !AlarmScheduler.podeAgendar(context)
            ) {

                val intent = Intent(
                    Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,
                    Uri.parse(
                        "package:${context.packageName}"
                    )
                ).apply {

                    addFlags(
                        Intent.FLAG_ACTIVITY_NEW_TASK
                    )
                }

                context.startActivity(intent)
            }

            true
        }

        AsyncFunction("podeTelaInteira") {

            if (Build.VERSION.SDK_INT >= 34) {

                val manager = contexto().getSystemService(
                    Context.NOTIFICATION_SERVICE
                ) as NotificationManager

                manager.canUseFullScreenIntent()

            } else {

                true
            }
        }

        AsyncFunction("solicitarTelaInteira") {

            if (Build.VERSION.SDK_INT >= 34) {

                val context = contexto()

                val intent = Intent(
                    Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT,
                    Uri.parse(
                        "package:${context.packageName}"
                    )
                ).apply {

                    addFlags(
                        Intent.FLAG_ACTIVITY_NEW_TASK
                    )
                }

                context.startActivity(intent)
            }

            true
        }

        AsyncFunction("agendar") { dados: String ->

            AlarmScheduler.agendar(
                contexto(),
                JSONObject(dados)
            ).toDouble()
        }

        AsyncFunction("cancelar") { id: String ->

            AlarmScheduler.cancelar(
                contexto(),
                id
            )

            AlarmScheduler.cancelar(
                contexto(),
                "${id}_soneca"
            )

            true
        }

        OnDestroy {

            pararPrevia()
        }
    }

    private fun pararPrevia() {

        previa?.stop()

        previa = null
    }
}