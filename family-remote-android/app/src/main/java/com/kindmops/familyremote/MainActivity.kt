package com.kindmops.familyremote

import android.Manifest
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { FamilyRemoteApp() }
    }
}

@Composable
private fun FamilyRemoteApp() {
    val context = LocalContext.current
    var cameraGranted by remember {
        mutableStateOf(ContextCompat.checkSelfPermission(context, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED)
    }
    var micGranted by remember {
        mutableStateOf(ContextCompat.checkSelfPermission(context, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED)
    }
    var selectedFolder by remember { mutableStateOf<Uri?>(null) }
    var status by remember { mutableStateOf("This device is not paired with a family dashboard yet.") }

    val permissionLauncher = rememberLauncherForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { result ->
        cameraGranted = result[Manifest.permission.CAMERA] == true || ContextCompat.checkSelfPermission(context, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED
        micGranted = result[Manifest.permission.RECORD_AUDIO] == true || ContextCompat.checkSelfPermission(context, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED
        status = if (cameraGranted || micGranted) "Permission granted on this device. No camera or microphone session is running." else "Permissions were not granted. You can change them in Android Settings."
    }
    val folderLauncher = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocumentTree()) { uri ->
        if (uri != null) {
            try {
                context.contentResolver.takePersistableUriPermission(uri, android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION)
            } catch (_: SecurityException) { }
            selectedFolder = uri
            status = "A folder was selected. Its contents are not uploaded or shared by this prototype."
        }
    }

    MaterialTheme(colorScheme = darkColorScheme(
        primary = Color(0xFF79E0C1), background = Color(0xFF0B1220), surface = Color(0xFF142238),
        onPrimary = Color(0xFF092019), onBackground = Color(0xFFEEF4FF), onSurface = Color(0xFFEEF4FF)
    )) {
        Surface(modifier = Modifier.fillMaxSize(), color = Color(0xFF0B1220)) {
            Column(
                modifier = Modifier.fillMaxSize().padding(20.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                Spacer(Modifier.height(10.dp))
                Text("FAMILY REMOTE", color = Color(0xFF79E0C1), fontWeight = FontWeight.Bold)
                Text("Android companion", style = MaterialTheme.typography.headlineLarge, fontWeight = FontWeight.Bold)
                Text("Your device stays in control. Choose what to share and approve access on this screen.", color = Color(0xFF9AABC4))

                Card(colors = CardDefaults.cardColors(containerColor = Color(0xFF142238)), shape = RoundedCornerShape(18.dp)) {
                    Column(Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("Device status", fontWeight = FontWeight.Bold)
                        Text("●  Not paired", color = Color(0xFFF4C66C))
                        Text(status, color = Color(0xFFB8C6D9), style = MaterialTheme.typography.bodySmall)
                    }
                }

                Card(colors = CardDefaults.cardColors(containerColor = Color(0xFF142238)), shape = RoundedCornerShape(18.dp)) {
                    Column(Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text("Permissions", fontWeight = FontWeight.Bold)
                        Row(horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                            Text("Camera")
                            Text(if (cameraGranted) "Granted" else "Not granted", color = if (cameraGranted) Color(0xFF79E0C1) else Color(0xFFF4C66C))
                        }
                        Row(horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                            Text("Microphone")
                            Text(if (micGranted) "Granted" else "Not granted", color = if (micGranted) Color(0xFF79E0C1) else Color(0xFFF4C66C))
                        }
                        Button(onClick = { permissionLauncher.launch(arrayOf(Manifest.permission.CAMERA, Manifest.permission.RECORD_AUDIO)) }, modifier = Modifier.fillMaxWidth()) {
                            Text("Review camera & microphone access")
                        }
                        Text("Granting permission does not start recording or streaming.", color = Color(0xFF9AABC4), style = MaterialTheme.typography.bodySmall)
                    }
                }

                Card(colors = CardDefaults.cardColors(containerColor = Color(0xFF142238)), shape = RoundedCornerShape(18.dp)) {
                    Column(Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text("Shared folder", fontWeight = FontWeight.Bold)
                        Text(selectedFolder?.lastPathSegment ?: "No folder selected", color = Color(0xFFB8C6D9))
                        OutlinedButton(onClick = { folderLauncher.launch(null) }, modifier = Modifier.fillMaxWidth()) {
                            Text("Choose a folder on this device")
                        }
                        Text("Android will show its folder picker. This prototype does not upload files.", color = Color(0xFF9AABC4), style = MaterialTheme.typography.bodySmall)
                    }
                }
                Spacer(Modifier.weight(1f))
                Text("Privacy first · Camera and microphone are never activated remotely by this prototype.", color = Color(0xFF8092AA), style = MaterialTheme.typography.labelSmall)
            }
        }
    }
}