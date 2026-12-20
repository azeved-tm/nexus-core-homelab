package io.github.azevedtm.nexuscore;

import android.content.Context;
import android.content.SharedPreferences;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import org.json.JSONObject;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/** One opt-in endpoint. Only an opaque review identifier crosses into the WebView. */
final class SessionVault {
    private static final String PROVIDER="AndroidKeyStore", KEY="nexus.reviewed.v1";
    private static final String CIPHER="AES/GCM/NoPadding";
    private final SharedPreferences prefs;
    SessionVault(Context context){
        prefs=context.getSharedPreferences("private-feed",Context.MODE_PRIVATE);
    }
    private KeyStore store() throws Exception{
        KeyStore ks=KeyStore.getInstance(PROVIDER);
        ks.load(null);
        return ks;
    }
    private static String encode(byte[] bytes){return Base64.encodeToString(bytes,Base64.NO_WRAP);}
    private static byte[] decode(String text){return Base64.decode(text,Base64.NO_WRAP);}
    void clear() throws Exception{
        boolean removed=prefs.edit().clear().commit();
        KeyStore ks=store();
        if(ks.containsAlias(KEY))ks.deleteEntry(KEY);
        if(!removed)throw new IllegalStateException();
    }
    void save(String review,ReadFeed feed) throws Exception{
        clear();
        KeyGenerator kg=KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES,PROVIDER);
        kg.init(new KeyGenParameterSpec.Builder(KEY,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .setKeySize(256).setRandomizedEncryptionRequired(true).build());
        Cipher cipher=Cipher.getInstance(CIPHER);
        cipher.init(Cipher.ENCRYPT_MODE,kg.generateKey());
        cipher.updateAAD(review.getBytes(StandardCharsets.US_ASCII));
        JSONObject data=new JSONObject().put("url",feed.endpoint.toString()).put("auth",feed.token)
            .put("root",feed.ca==null?"":encode(feed.ca));
        byte[] ciphertext=cipher.doFinal(data.toString().getBytes(StandardCharsets.UTF_8));
        if(!prefs.edit().putString("iv",encode(cipher.getIV())).putString("box",encode(ciphertext)).commit())
            throw new IllegalStateException();
    }
    ReadFeed open(String review) throws Exception{
        SecretKey key=(SecretKey)store().getKey(KEY,null);
        if(key==null)throw new IllegalStateException();
        Cipher cipher=Cipher.getInstance(CIPHER);
        cipher.init(Cipher.DECRYPT_MODE,key,new GCMParameterSpec(128,decode(prefs.getString("iv",""))));
        cipher.updateAAD(review.getBytes(StandardCharsets.US_ASCII));
        JSONObject data=new JSONObject(new String(cipher.doFinal(decode(prefs.getString("box",""))),StandardCharsets.UTF_8));
        String root=data.getString("root");
        return new ReadFeed(data.getString("url"),data.getString("auth"),root.isEmpty()?null:decode(root));
    }
}
