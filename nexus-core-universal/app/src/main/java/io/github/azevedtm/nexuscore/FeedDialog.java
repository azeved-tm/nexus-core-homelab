package io.github.azevedtm.nexuscore;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.app.AlertDialog;
import android.text.InputType;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebView;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.Toast;
import android.widget.CheckBox;
import android.widget.Button;
import android.widget.ScrollView;
import java.io.InputStream;
import java.io.ByteArrayOutputStream;
import java.security.MessageDigest;
import java.security.cert.X509Certificate;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import javax.net.ssl.SSLException;
import org.json.JSONObject;

/** The user must opt in and finish review before this session may survive app restarts. */
final class FeedDialog {
    private final Activity owner;
    private final WebView view;
    private final ExecutorService worker=Executors.newSingleThreadExecutor();
    private ReadFeed feed;
    private Uri document;
    private String picker;
    static final int FOLLOW=12, CA=13;
    private final SessionVault vault;
    private String proposed;
    private int generation;
    private byte[] selectedRoot;
    private Button selectRoot;
    private CheckBox remember;
    private void failure(String id){
        if(!closed)view.evaluateJavascript("window.vaultError("+JSONObject.quote(id)+")",null);
    }
    private void forgetStored(){
        worker.execute(()->{
            try{vault.clear();}catch(Exception e){owner.runOnUiThread(()->failure(""));}
        });
    }
    private void approve(String ticket){
        ReadFeed current=feed;
        if(current==null||!ticket.equals(proposed))return;
        proposed=null;
        worker.execute(()->{
            try{vault.save(ticket,current);}
            catch(Exception e){
                try{vault.clear();}catch(Exception ignored){}
                owner.runOnUiThread(()->failure(ticket));
            }
        });
    }
    private void restore(String ticket,String id){
        forget();
        final int epoch=generation;
        worker.execute(()->{
            ReadFeed recovered;
            try{recovered=vault.open(ticket);}
            catch(Exception e){
                owner.runOnUiThread(()->{if(generation==epoch)answer(id,"vault","");});
                return;
            }
            owner.runOnUiThread(()->{
                if(closed||epoch!=generation)return;
                feed=recovered;
                load(id);
            });
        });
    }
    void selectedCA(Uri uri){
        if(dialog==null||selectRoot==null)return;
        final int epoch=generation;
        if(uri==null){
            selectRoot.setEnabled(true);
            selectRoot.setText("Seleção cancelada. Escolha a CA ou cancele a conexão");
            return;
        }
        worker.execute(()->{
            try(InputStream in=owner.getContentResolver().openInputStream(uri);
                ByteArrayOutputStream out=new ByteArrayOutputStream()){
                if(in==null)throw new ReadFeed.Invalid();
                int n;
                byte[] buf=new byte[4096];
                while((n=in.read(buf))!=-1){
                    if(out.size()+n>32768)throw new ReadFeed.Invalid();
                    out.write(buf,0,n);
                }
                X509Certificate cert=ReadFeed.parseCA(out.toByteArray());
                byte[] der=cert.getEncoded();
                StringBuilder hex=new StringBuilder();
                for(byte b:MessageDigest.getInstance("SHA-256").digest(der))hex.append(String.format(Locale.ROOT,"%02X",b&255));
                owner.runOnUiThread(()->{
                    if(closed||epoch!=generation||dialog==null)return;
                    selectedRoot=der;selectRoot.setEnabled(true);
                    selectRoot.setText("CA exclusiva · compare SHA-256 antes de continuar\n"+hex);
                    dialog.getButton(AlertDialog.BUTTON_POSITIVE).setEnabled(true);
                });
            }catch(Exception e){
                owner.runOnUiThread(()->{
                    if(!closed&&epoch==generation&&dialog!=null){selectRoot.setText("CA inválida. Escolha outro certificado público");selectRoot.setEnabled(true);}
                });
            }
        });
    }
    void selected(Uri uri) {
        String id=picker;picker=null;
        if(id==null)return;
        if(uri==null){answer(id,"cancel","");return;}
        document=uri;load(id);
    }
    private boolean closed;
    private AlertDialog dialog;
    FeedDialog(Activity a, WebView w){owner=a;view=w;vault=new SessionVault(a);}
    private void answer(String id,String error,String json) {
        if(!closed)view.evaluateJavascript("window.nexusReply("+JSONObject.quote(id)+","+
            JSONObject.quote(error)+","+JSONObject.quote(json)+","+id.equals(proposed)+")",null);
    }
    void handle(String url) {
        if(url.equals("nexus:forget")){forget();forgetStored();return;}
        if(url.matches("nexus:approve-[0-9a-f]{24}")){approve(url.substring(14));return;}
        if(url.matches("nexus:resume-[0-9a-f]{24}-[0-9a-f]{24}")){
            String[] parts=url.split("-");restore(parts[1],parts[2]);return;
        }
        if(!url.matches("nexus:(setup|read|document)-[0-9a-f]{24}"))return;
        String id=url.substring(url.indexOf('-')+1);
        if(url.startsWith("nexus:read-")){load(id);return;}
        forget();forgetStored();
        if(url.startsWith("nexus:document-")){
            picker=id;
            Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                .setType("*/*").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                .putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"application/json","text/plain","application/octet-stream"});
            try{owner.startActivityForResult(i,FOLLOW);}catch(RuntimeException e){selected(null);}
            return;
        }
        LinearLayout form=new LinearLayout(owner);
        form.setOrientation(LinearLayout.VERTICAL);
        form.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
        int pad=(int)(owner.getResources().getDisplayMetrics().density*20);
        form.setPadding(pad,0,pad,0);
        EditText address=new EditText(owner), value=new EditText(owner);
        address.setHint("Origem HTTPS autorizada");
        address.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_VARIATION_URI);
        value.setHint("Token de leitura da ponte");
        value.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_VARIATION_PASSWORD);
        address.setSingleLine();value.setSingleLine();
        value.setTransformationMethod(android.text.method.PasswordTransformationMethod.getInstance());
        value.setImeOptions(android.view.inputmethod.EditorInfo.IME_FLAG_NO_PERSONALIZED_LEARNING);
        address.setSaveEnabled(false);value.setSaveEnabled(false);
        selectRoot=new Button(owner);
        selectRoot.setText("Usar CA privada desta fonte (opcional)");
        selectRoot.setAllCaps(false);
        selectRoot.setOnClickListener(v->{
            selectedRoot=null;
            dialog.getButton(AlertDialog.BUTTON_POSITIVE).setEnabled(false);
            selectRoot.setEnabled(false);
            try{
                owner.startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*")
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION),CA);
            }catch(RuntimeException e){selectedCA(null);}
        });
        remember=new CheckBox(owner);
        remember.setText("Retomar esta leitura após reabrir o app. Guardar o acesso cifrado neste aparelho após a revisão.");
        remember.setSaveEnabled(false);
        form.addView(address);form.addView(selectRoot);form.addView(value);form.addView(remember);
        ScrollView scroll=new ScrollView(owner);scroll.addView(form);
        dialog=new AlertDialog.Builder(owner).setTitle("Fonte privada")
            .setMessage("Confira o destino HTTPS antes de enviar o token. Use somente uma credencial de leitura da ponte. Sem retomada, o token fica apenas na memória. Use a CA pública verificada da ponte se necessário.")
            .setView(scroll).setPositiveButton("Consultar",null)
            .setNegativeButton("Cancelar",(d,w)->answer(id,"cancel",""))
            .setOnCancelListener(d->answer(id,"cancel","")).create();
        dialog.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        dialog.show();
        dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(v->{
            try {
                feed=new ReadFeed(address.getText().toString().trim(),value.getText().toString().trim(),selectedRoot);
                proposed=remember.isChecked()?id:null;
                value.setText("");dialog.dismiss();dialog=null;load(id);
            } catch(Exception e){
                Toast.makeText(owner,"Confira a origem HTTPS e o token de leitura.",Toast.LENGTH_LONG).show();
            }
        });
    }
    private void load(String id){
        ReadFeed current=feed;
        Uri file=document;
        if(current==null&&file==null){answer(id,"denied","");return;}
        worker.execute(()->{
            String problem="",json="";
            try{json=file==null?current.read():ReadFeed.decode(owner.getContentResolver().openInputStream(file));}
            catch(ReadFeed.Missing e){problem="route";}
            catch(SecurityException e){problem="file";}
            catch(ReadFeed.Denied e){problem="denied";}
            catch(ReadFeed.Invalid e){problem="invalid";}
            catch(SSLException e){problem="tls";}
            catch(Exception e){problem="network";}
            final String result=json, error=problem;
            owner.runOnUiThread(()->{
                if(closed||feed!=current||document!=file)return;
                if(error.equals("denied")||error.equals("tls"))feed=null;
                answer(id,error,result);
            });
        });
    }
    void forget(){
        generation++;
        feed=null;document=null;picker=null;proposed=null;
        selectedRoot=null;selectRoot=null;remember=null;
        if(dialog!=null){dialog.dismiss();dialog=null;}
    }
    void destroy(){closed=true;forget();worker.shutdown();}
}
